"""Exercise the Book of Tides using the same UI and save as the Android WebView."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(5000)
 p.on('pageerror',lambda e: (errors.append(str(e)),print(str(e)[:160])))
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 def tap(a):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',a)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if p.evaluate('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+a+'"]').first.tap()
  p.wait_for_function('!locked')
 def shot(name):
  p.wait_for_timeout(350)
  p.screenshot(path=root/'tests'/('saga-'+name+'.jpg'),quality=92)
 p.evaluate("data.intro=2;data.still=true;home();save()")
 shot('cabin')
 tap('atlas')
 shot('map')
 tap('island:0')
 shot('port')
 tap('sailTo:22')
 shot('battle')
 p.reload()
 assert p.evaluate("data.fight.saga&&data.fight.m===22")
 p.evaluate("data.fight.result='loss';finish()")
 tap('sagaNext')
 tap('assist')
 tap('sailTo:22')
 assert p.evaluate("data.fight.armor===3")
 p.evaluate("data.fight.result='win';finish()")
 p.reload()
 assert p.evaluate("port(0).step===2&&limit(97)===2&&limit(98)===2&&world().victories===1")
 tap('unwrap')
 tap('sagaNext')
 p.evaluate("""()=>{
  for(let k=1;k<6;k++){sagaStart(questId(0,k));data.fight.result='win';finish();act('sagaNext')}
 }""")
 shot('choice')
 tap('chooseRoad:0')
 tap('riddle')
 tap('answer:1')
 assert p.evaluate('!port(0).proof')
 tap('answer:0')
 tap('close')
 tap('sagaDeck')
 tap('filters')
 tap('realmFilter')
 tap('sort:-10')
 shot('cards')
 tap('view:97')
 tap('close')
 tap('exitdeck')
 assert p.evaluate('screen==="saga"&&limit(277)&&limit(457)===2')
 p.evaluate("""()=>{
  for(let r=0;r<12;r++){
   if(!accessible(r))throw Error('gate '+r)
   chronicle().at=r
   for(let k=port(r).step;k<17;k=port(r).step){
    if(k===6&&r){sagaAction('chooseRoad',r%2);sagaAction('answer',realms[r].right)}
    const m=questId(r,k)
    const b=newFight(m,data.deck,{saga:true})
    b.result='win';award(b)
    if(port(r).step!==stopFrom(r,k+1))throw Error('step '+k)
   }
  }
  save();finale()
 }""")
 shot('endings')
 for i in range(3):
  tap('ending:'+str(i))
  p.evaluate("finale()")
 p.reload()
 assert p.evaluate('totalLegs()===204&&solved()===12&&chronicle().ends.length===3&&cards.slice(97,649).every(c=>limit(c.id)===(c.royal?1:2))')
 tap('atlas')
 tap('shipmates')
 tap('sagaMate:15')
 tap('close')
 tap('island:11')
 tap('tracks')
 tap('review:225')
 tap('sailTo:225')
 assert p.evaluate("data.fight.companion===15&&data.fight.team[0].id===37")
 p.evaluate("data.fight.result='win';finish()")
 tap('unwrap')
 tap('sagaNext')
 tap('chooseRoad:0')
 assert p.evaluate('openSkies()===7&&!port(11).rewrite')
 assert not errors,errors
 print('Campaign, save, collection, replay, three endings OK')
 b.close()
