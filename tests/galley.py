"""Verify the integrated cabin in isolated saves and the offline release."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True,reduced_motion="reduce")
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('requestfailed',lambda r: errors.append(r.url[:100]))
 p.set_default_timeout(6200)
 p.context.set_offline(True)
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri(),timeout=45000)
 run=p.evaluate
 run("document.fonts.ready")
 def tap(s):
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+s+'"]').first.tap()
 def shot(i):
  p.wait_for_timeout(360)
  p.screenshot(path=root/'tests'/('galley-'+i+'.png'))
 def check():
  missed=run("""()=>[...app.querySelectorAll('button:enabled')].filter(e=>e.offsetWidth).filter(e=>{
   const r=e.getBoundingClientRect()
   return r.width<12||r.height<12||!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(e=>e.dataset.do)""")
  assert not missed,(p.viewport_size,missed)
 run("""data.fight=null;data.intro=2;data.lessonState='done';data.still=true;
     document.body.classList.add('still');home();save()""")
 assert run("""async()=>{for(const selector of ['.seaDesk','.talkBear .art','.galleyPlate','.fanPreview .legends']){
   let img=new Image()
   img.src=getComputedStyle(document.querySelector(selector)).backgroundImage.slice(5,-2)
   await img.decode()
   if(!img.naturalWidth)return false
  }return true}""")
 assert run("""()=>{const icons=[...document.querySelectorAll('.portButton svg.shipMark')]
  return icons.length>=7&&new Set(icons.map(svg=>svg.innerHTML)).size===icons.length}""")
 check()
 shot('cabin')
 deck=run('data.deck')
 tap('bruno')
 assert run('screen==="watch"&&app.querySelectorAll(".watchHand .card").length===3')
 shot('watch')
 tap('watchLog');tap('close')
 tap('watchPick:0');tap('watchPick:0')
 assert run('modal.open&&modal.innerText.includes(cards[0].name)')
 run("huntBack()")
 tap('watchKeep');run('huntBack()')
 assert run("screen==='home'&&cabinLog().watch===0")
 p.reload()
 tap('bruno')
 assert run("app.classList.contains('posted')&&berth===0")
 tap('watchKeep');tap('watchPick:2');tap('watchKeep')
 assert run('cabinLog().watch===2')
 tap('home')
 run('world().day++;data.coins=40')
 tap('bruno')
 assert not run("app.classList.contains('posted')")
 tap('coffee');tap('buy')
 assert run("data.coffee&&data.coins===10&&screen==='watch'")
 assert run('data.deck')==deck
 tap('home');tap('quarters');tap('settings');shot('settings')
 assert run("modal.querySelectorAll('[role=switch]').length===4")
 for key in ['music','ambient','speed','sound']:
  before=run(f'''modal.querySelector('[data-do="{key}"]').ariaChecked''')
  tap(key)
  assert run(f'''modal.querySelector('[data-do="{key}"]').ariaChecked''')!=before
  if key=='sound':assert run("modal.querySelector('[data-do=music]').disabled===!data.sound")
  tap(key)
 tap('levels');run("huntBack()");assert run("modal.classList.contains('tuning')")
 tap('close')
 tap('table')
 tap('deck');shot('deck')
 assert not p.locator('#findCard').is_visible()
 tap('searchBook');p.locator('#findCard').fill('волк')
 assert run("catalog().some(c=>c.id===1)&&catalog().every(c=>cleanText(c.name+c.desc+schools[c.family]).includes('волк'))")
 tap('fine');tap('applyBook');tap('sort:-3');tap('editBook');tap('curve')
 run("huntBack()");assert run("!!modal.querySelector('.bookTools')")
 tap('close');tap('exitdeck')
 tap('quarters');shot('menu');tap('album');shot('album');tap('albumTools');tap('close');tap('home')
 tap('quarters');tap('atlas');tap('atlasLog');tap('close');tap('island:0')
 if run("screen==='reel'"):tap('reelDone')
 shot('chapter')
 tap('focusQuest');tap('satchel:22');tap('close');run("huntBack()")
 assert run("screen==='saga'&&!app.classList.contains('exploring')")
 tap('sailTo:22')
 run('data.fight.hand=[0,1,2,10];data.fight.mana=3;board()')
 shot('battle')
 run("data.fight.result='win';finish()")
 tap('leafTurn');shot('story');tap('replyInk:1');tap('unwrap');tap('dock')
 run("""hearth().built=[0,1,2];frontier().active=1;world().victories=30;
     chronicle().ports.forEach(x=>{x.step=17;x.choice=1})
     cabinLog().shown=[0,1,2,3,4,5,6];saltLog().wins=[2];home()""")
 for w,h in [(320,568),(360,780),(393,851),(768,1024),(640,360),(844,390),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(180)
  check()
  tap('quarters');check();run('huntBack()')
  tap('bruno')
  check()
  for i in [0,2,1]:
   tap('watchPick:'+str(i))
   tap('watchKeep')
   assert run("""()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const hand=[...app.querySelectorAll('.watchHand .card')].map(e=>e.getBoundingClientRect())
    return rect('.watchTalk p').bottom<=Math.min(...hand.map(r=>r.top))+2 &&
      rect('.watchRule').top>=Math.max(...hand.map(r=>r.bottom))-3
   }"""),(w,i)
   tap('watchKeep')
  tap('home')
  print(w,'OK')
 assert not errors,errors
 print('Cabin, conversation, day change, saves, coffee, navigation, battle and story OK')
