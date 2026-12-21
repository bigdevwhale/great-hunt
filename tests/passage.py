"""First voyage, cabin, safe deck changes and typography in isolated browser storage."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(7000)
 p.set_default_navigation_timeout(55000)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 run=p.evaluate
 run("document.fonts.ready")
 def tap(key):
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
  p.wait_for_function('!locked')
 def shot(name):
  p.wait_for_timeout(450)
  p.screenshot(path=root/'tests'/('passage-'+name+'.jpg'),quality=92)
 run("data.intro=2;data.lessonState='done';data.still=true;document.body.classList.add('still');home();save()")
 tap('quarters');tap('guild');tap('home')
 assert run("screen==='home'")
 tap('quarters');tap('atlas');tap('island:0')
 for step,n in enumerate([0,3,4,6]):
  run('k=>{port(0).step=k;island(0);portDetails(true)}',step)
  assert p.locator('.mapPin:visible').count()==n
 for w,h in [(320,568),(360,640),(393,808),(844,390),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  for step in (0,5,6,16,17):
   run("k=>{port(0).step=k;island(0)}",step)
   assert run("""()=>{const el=app.querySelector('.chapterDock button:last-child'),r=el.getBoundingClientRect()
    return r.left>=0 && r.bottom<=innerHeight+1 && el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}"""),(w,step)
 run('port(0).step=0;island(0)')
 shot('first')
 tap('focusQuest');tap('allPlaces');assert p.locator('.mapPin:visible').count()==6
 tap('atlas');tap('home');tap('deck');tap('minus:0')
 before=run('draft.slice()')
 tap('editBook');tap('welcome');tap('gift:2')
 assert run('draft')==before and run('world().gift')
 tap('close');tap('plus:0');tap('plus:32');shot('swap')
 if not p.locator('dialog [data-do="swapWith:1"]').is_visible():p.locator('.otherSwaps summary').tap()
 tap('swapWith:1');tap('editBook');tap('stacks');tap('clearDraft');tap('close')
 assert run('count(32)===1 && draft.length===30')
 tap('save')
 run("world().victories=8;data.coins=250;port(0).step=17;chronicle().at=1;home()")
 tap('quarters');tap('visitor');tap('close');p.reload()
 tap('quarters');tap('visitor');tap('replyVisit');tap('close')
 run('act("replyVisit")')
 assert run("data.coins===253&&!find('visitor')&&cabinLog().history.length===1")
 tap('quarters');tap('furnish');p.locator('.tailor summary').tap();p.locator('#boatName').fill('Ласточка');tap('renameShip')
 for j in [1,2,3]:
  if not run("app.classList.contains('aboard')"):tap('quarters')
  tap('furnish');tap('roomBrowse:'+str(j));tap('fitRoom:'+str(j))
 p.reload()
 assert run("data.coins===198&&cabinLog().shown.length===3&&app.querySelector('h1').innerText==='Ласточка'")
 run("world().day++;home()");shot('cabin')
 tap('quarters');tap('medalWorld:0');tap('close');tap('table');tap('resumeRoute:1')
 assert run('chronicle().at===1')
 run("port(1).step=16;port(1).choice=0;island(1)")
 tap('sailTo:55')
 assert run("app.classList.contains('lordBattle')")
 shot('lord')
 tap('spread');tap('view:'+str(run('data.fight.hand[0]')))
 run('huntBack()')
 assert run("modal.open&&!!modal.querySelector('.spread')")
 tap('close')
 for w,h in [(320,568),(390,844)]:
  p.set_viewport_size(dict(width=w,height=h))
  failures=run("""()=>{const bad=[]
   for(let i=0;i<cards.length;i+=5){
    data.fight.hand=cards.slice(i,i+5).map(c=>c.id).concat([1,2,3,4]);board()
    for(const el of app.querySelectorAll('.hand .card b')){
     if(el.scrollHeight>el.clientHeight+1||el.scrollWidth>el.clientWidth+1)bad.push(el.innerText)
    }
   }return bad}""")
  assert not failures,(w,failures[:10])
  print('All 689 names fit',w)
 run('''()=>{data.fight=null
  for(const x of chronicle().ports){x.step=17;x.choice=1}
  for(let r=11;r>=0;r--){
   for(let k=0;k<=17;k++){
    const x=port(r);x.step=k;x.choice=k<7?null:1;island(r)
    if(!app.querySelector('.portTale')||!find('focusQuest')||app.innerText.includes('undefined'))throw Error('Chapter '+r+' / '+k)
    const cmd=k===6?'chooseRoad:0':k===17?(r===11?'finals':'atlas'):'sailTo:'+questId(r,k)
    if(![...app.querySelectorAll('button')].some(b=>b.dataset.do===cmd&&b.offsetWidth))throw Error('Missing '+cmd)
    portDetails(true)
    if(!app.querySelector('.fieldMap').offsetWidth)throw Error('Missing map')
   }
  }
 }''')
 print('All 204 encounters, forks and endings accessible')
 for r in range(12):
  run('r=>{const b=data.fight=newFight(questId(r,16),startDeck(),{saga:true});b.turn=3;board()}',r)
  assert run("app.querySelector('.enemyName small').innerText.length>0")
 assert not errors,errors
 print('Navigation, cabin, gifts, all legend warnings and card readability OK')
 b.close()
