"""Touch navigation and persisted choices in isolated offline games."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri()
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for w,h in [(320,568),(390,844),(844,390)]:
  p=b.new_page(viewport=dict(width=w,height=h),has_touch=True,reduced_motion='reduce')
  p.context.set_offline(True)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('requestfailed',lambda r: errors.append(r.url[:100]))
  p.set_default_timeout(6200)
  p.set_default_navigation_timeout(55000)
  p.goto(url)
  run=p.evaluate
  run("document.fonts.ready")
  run("data.intro=2;data.lessonState='done';data.fight=null;data.still=true;document.body.classList.add('still');home()")
  def tap(key):
   p.wait_for_function('!locked')
   target=p.locator('dialog' if run('modal.open') else '#app')
   target.locator('[data-do="'+key+'"]').first.tap()
  tap('quarters');tap('furnish')
  coins=run('data.coins')
  assert run("!!modal.querySelector('.furnish0')&&!cabinLog().owned.includes(0)")
  tap('fitRoom:0')
  assert run("cabinLog().shown.includes(0)&&!!app.querySelector('.galleyPlate .furnish0')")
  assert run('data.coins')==coins-run('fittings[0][2]')
  tap('furnish');tap('fitRoom:0')
  assert run('data.coins')==coins-run('fittings[0][2]') and run('!cabinLog().shown.includes(0)')
  tap('album')
  count=p.locator('.folios .card').count()
  assert count and not p.locator('.folios .unknown').count()
  tap('allPrints')
  assert p.locator('.folios .card').count()>count
  tap('ownedPrints')
  assert p.locator('.folios .card').count()==count
  run("hearth().bonds={1:1,2:3};hearth().unread=[2,1];kitPage()")
  tap('letters')
  assert run("modal.querySelector('.trailCard').dataset.do==='readLetter:2'")
  tap('readLetter:2');tap('letters')
  assert run("modal.querySelector('.trailCard').dataset.do==='readLetter:1'")
  run("modal.close();port(0).step=6;modes()")
  ids=run("season().preview[0]")
  p.reload()
  run('modes()')
  tap('draftNew')
  assert run('season().offers[0]')==ids
  for i in [0,1,2,1,0]:
   tap('draftPick:'+str(i))
  assert run("season().deck.length===30&&new Set(season().deck).size===15")
  run("data.fight=null;port(0).step=16;port(0).choice=1;island(0);act('sailTo:38');data.fight.hand=[24,27,637,54,30,5,1,2,3];data.fight.turn=3;data.fight.mana=3;board()")
  tap('hand:0')
  assert run("!!app.querySelector('.hand .lift')&&!!app.querySelector('.choiceArt')")
  tap('pause')
  before=run("data.music!==false")
  tap('music')
  assert run('data.music!==false')!=before
  tap('close')
  assert not errors,errors
  p.close()
  print('Preview, album, letters, draft, battle, pause OK',w,h)
