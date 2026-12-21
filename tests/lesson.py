"""Finish the onboarding fight via real taps, including suspend, replay and skip."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
url=(root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for w,h in [(390,844),(320,568),(844,390)]:
  errors=[]
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True)
  p.on('pageerror',lambda e: (errors.append(str(e)),print(str(e)[:200])))
  p.set_default_timeout(6000)
  p.set_default_navigation_timeout(35000)
  p.goto(url)
  run=p.evaluate
  def tap(key):
   p.wait_for_function('!locked')
   scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
   scope.locator('[data-do="'+key+'"]').first.tap()
   p.wait_for_function('!locked')
  def cue(key):
   p.wait_for_function("key=>!!find(key)?.classList.contains('teachHere')",arg=key)
   assert run("""()=>{const r=app.querySelector('.hint span').getBoundingClientRect(),h=app.querySelector('.hand').getBoundingClientRect()
   return r.left>=0 && r.right<=innerWidth+1 && (r.bottom<h.top+5 || r.left>=h.right-3)}"""),(w,key)
   tap(key)
  def shot(i):
   p.wait_for_timeout(330)
   p.screenshot(path=root/'tests'/('lesson-'+str(w)+'-'+i+'.jpg'),quality=92)
  if w!=390:run('data.still=true')
  tap('world:0');tap('intro:0');tap('intro:1');tap('intro:2');tap('intro:3');tap('firstDraw')
  shot('first')
  tap('end');assert run('data.fight.turn===1')
  assert run("sel?.kind==='hand' && sel.i===0")
  tap('cancel');cue('hand:0');shot('aim');cue('ally:2');cue('end')
  if w==390:p.reload()
  shot('attack')
  cue('ally:2');cue('enemy:2');cue('hand:0');cue('enemy:-1');cue('end')
  shot('last')
  if w==320:cue('ally:2')
  else:cue('hand:0');cue('ally:1');cue('ally:1')
  cue('enemy:-1')
  assert run("data.lessonState==='done'&&data.coins===20&&!data.wins.length&&!totalLegs()&&world().day===1")
  tap('lessonHunt')
  if run("screen==='reel'"):tap('reelDone')
  assert run("screen==='saga'&&!!find('sailTo:22')")
  tap('atlas');tap('home');tap('quarters');tap('settings');tap('lessonStart')
  tap('lessonHelp');tap('close');tap('lessonSkip');tap('lessonHome')
  p.reload()
  assert run("screen==='home'&&!data.fight")
  assert not errors,errors
  print('Lesson OK',w)
  p.close()
 b.close()
