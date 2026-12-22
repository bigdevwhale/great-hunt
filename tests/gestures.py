from pathlib import Path
from playwright.sync_api import sync_playwright
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=393,height=851),has_touch=True)
 p.set_default_timeout(7000)
 p.on('pageerror',lambda e: errors.append(str(e)[:200]))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 p.evaluate('document.fonts.ready')
 def click(a):
  p.wait_for_function('!locked')
  p.locator('[data-do="'+a+'"]').first.tap()
  p.wait_for_function('!locked')
 def shot(name):
  p.wait_for_timeout(450)
  p.screenshot(path=root/'tests'/(name+'.jpg'),quality=92)
 def point(a):
  r=p.locator('[data-do="'+a+'"]').first.bounding_box()
  return r['x']+r['width']/2,r['y']+r['height']/2
 def drag(a,c):
  x,y=point(a)
  p.mouse.move(x,y);p.mouse.down()
  x,y=point(c)
  p.mouse.move(x,y,steps=12);p.mouse.up()
  p.wait_for_function('!locked')
  p.wait_for_timeout(480)
 p.evaluate("""()=>{data.intro=2;begin(3);const b=data.fight;b.boss=37;b.turn=6;b.mana=6;b.hand=[3,21,2,12];b.enemy[0]=unit(b,17);b.enemy[0].ice=1;b.enemy[1]=unit(b,5);b.enemy[3]=unit(b,12);b.team[4]=unit(b,2);b.team[4].ready=true;board()}""")
 p.wait_for_function("!document.querySelector('.lordEntrance')")
 p.wait_for_timeout(300)
 drag('hand:0','ally:0')
 assert p.evaluate('data.fight.team[0]?.id===3')
 x,y=point('hand:0');p.mouse.move(x,y);p.mouse.down();p.wait_for_timeout(550);p.mouse.up()
 assert p.evaluate('modal.open')
 shot('inspect')
 click('close')
 p.wait_for_timeout(480)
 drag('hand:0','enemy:0')
 assert p.evaluate('JSON.stringify(data.fight.enemy.slice(0,4).map(u=>u.h))==="[1,5,1,2]"')
 drag('ally:4','enemy:1')
 assert p.evaluate('data.fight.enemy[1].h===2')
 click('spread');click('stock');click('close')
 click('discard');click('close');click('close')
 click('end')
 assert p.evaluate("!app.querySelector('.hint').textContent.includes('Ход противника')")
 p.evaluate("data.fight.hand=[8,18,14,9,10,5,11,13,16];board()")
 for w,h in [(320,568),(393,851),(851,393),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h))
  shot('winter-'+str(w))
  outside=p.evaluate("""()=>[...document.querySelectorAll('.hand .cost,.player button,.stock,.discard,.hand .card,.hint,.boss')].filter(e=>{const r=e.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.bottom>innerHeight+1||r.top<0}).map(e=>[e.className,e.offsetWidth])""")
  assert not outside,(w,outside)
 p.evaluate("data.fight.boss=1;data.fight.mana=3;data.fight.skill=false;board()")
 click('skill');click('enemy:-1');shot('finale')
 assert p.evaluate('data.fight.result==="win"')
 click('unwrap');p.wait_for_selector('[data-do=dock]');click('dock')
 click('quarters');click('settings');click('sound')
 assert not p.evaluate('data.sound')
 click('speed');click('close')
 p.evaluate('begin(1)')
 click('end')
 assert p.evaluate('data.fight.turn===2')
 assert not errors,errors
 print('Gestures OK')
 b.close()
