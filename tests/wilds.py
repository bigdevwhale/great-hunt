"""Exercise the new travel loop on a phone viewport. Force results only to test reward transitions."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(6500)
 p.set_default_navigation_timeout(35000)
 p.on('pageerror',lambda e: (errors.append(str(e)),print(str(e)[:200],flush=True)))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 run=p.evaluate
 def tap(key):
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
  p.wait_for_function('!locked')
 def shot(key):
  p.wait_for_timeout(325)
  p.screenshot(path=root/'tests'/('wild-'+key+'.jpg'),quality=92)
 def win(dest='extraNext'):
  run('data.fight.result="win";finish()')
  tap('unwrap');p.wait_for_selector('[data-do=dock]');tap(dest)
 run("data.intro=2;data.still=true;data.coins=250;port(0).step=6;port(0).choice=0;learnPath(0,0);island(0)")
 for w,h in [(320,568),(844,390),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h));shot('map'+str(w))
  assert run("""()=>[...document.querySelectorAll('.mapPin')].every(e=>{let r=e.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&r.height>42})""")
 tap('readField:0');tap('answerField:1');tap('answerField:0');tap('close')
 assert run('frontier().shards===1')
 tap('wildFair');tap('tradeHere:2')
 assert run("data.coins===240&&frontier().shards===3")
 tap('craftRoom');tap('schoolCraft');tap('forgeWild:22');tap('close')
 assert run('limit(22)===2&&frontier().shards===0')
 for j in [2,0,1]:
  tap('storySite:'+str(j));tap('beginStory:'+str(j))
  assert run('data.fight.storyId')==j
  if j==2:
   shot('story')
   run('data.fight.result="loss";finish()')
   assert p.locator('.afterLoss').count()==1
   tap('extraNext');tap('storySite:2');tap('beginStory:2')
  win()
 assert run('frontier().won.join()==="2,0,1"&&port(0).step===6&&frontier().shards===12')
 tap('kit');tap('craftRoom');shot('craft');tap('blueprint:0');tap('forgeWild:654');shot('relic');tap('close')
 p.reload();tap('atlas');tap('island:0')
 assert run('limit(654)===1&&frontier().shards===8')
 tap('wildRival');tap('sparWild')
 assert run('data.fight.rivalDeck.length===29')
 win()
 tap('deepGate');tap('deepStart');run('data.fight.hp=17');win()
 assert run('frontier().cave.hp===17')
 tap('deepRest');tap('deepStart')
 assert run('data.fight.hp===23')
 win();tap('deepBrace');tap('deepStart')
 assert run('data.fight.armor>=4')
 win()
 assert run('!frontier().cave&&frontier().depths.includes(0)')
 tap('fastDuel');tap('skipToDuel')
 assert run('port(0).step===15&&limit(111)&&limit(291)')
 tap('sailTo:37');win('sagaNext')
 tap('sailTo:38');run('data.fight.boss=5;board()');tap('befriend');tap('unwrap');tap('sagaNext')
 assert run('frontier().active===0&&port(0).step===17&&limit(637)')
 tap('atlas');tap('home')
 run('hearth().built=[0,1,2];chronicle().ends.push(0);home();save()')
 shot('hearth')
 tap('chest');tap('trophyHall');shot('wall');tap('medalWorld:0');tap('close')
 assert p.locator('dialog .trophyWall').count()==1
 tap('close');assert p.locator('dialog [data-do=trophyHall]').count()==1
 tap('close')
 tap('deck');tap('vows');tap('vowPick:3');tap('close');tap('save')
 tap('atlas');tap('secondBook');tap('nightDeck');tap('save');tap('nightRun')
 assert run('data.fight.vow===3&&data.fight.plusRun===1&&data.fight.pet===0')
 win()
 assert run('frontier().plus===1&&port(0).step===17&&limit(637)===1')
 assert not errors,errors
 print('Stories, field lesson, crafting, trade, rival, dungeon, shortcut, taming, vows, second campaign OK')
 b.close()
