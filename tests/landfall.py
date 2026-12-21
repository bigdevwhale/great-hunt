from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),has_touch=True)
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 import sys
 p.goto(Path(sys.argv[1] if len(sys.argv)>1 else 'index.html').resolve().as_uri(),timeout=50000)
 run=p.evaluate
 run('document.fonts.ready')
 def shot(name):
  p.wait_for_timeout(620)
  p.screenshot(path='tests/landfall-'+name+'.jpg',quality=90)
 def tap(key):
  p.wait_for_function('!locked')
  scope=p.locator('dialog') if run('modal.open') else p.locator('#app')
  scope.locator('[data-do="'+key+'"]').first.tap()
  p.wait_for_function('!locked')


 run("document.body.classList.add('still')")
 shot('intro')
 tap('world:0');tap('intro:0');tap('intro:1');shot('crate')
 run("data.intro=2;data.still=true;data.lessonState='done';home()")
 shot('cabin')
 tap('quarters');tap('atlas');shot('atlas');tap('island:0')
 if run("screen==='reel'"):tap('reelDone')
 tap('sailTo:22')
 run("data.fight.result='win';finish()")
 coins=run('data.coins')
 tap('leafTurn');shot('reply')
 tap('replyInk:1')
 p.reload()
 assert run('screen==="result"&&data.fight.leaf===2&&port(0).reply===1')
 tap('leafBack');tap('leafTurn')
 assert run('data.coins')==coins
 tap('unwrap');tap('sagaNext')
 tap('focusQuest');tap('notes')
 assert run('modal.innerText.includes(crossingsBook[0][4][1])')
 tap('close')
 run('home()');shot('post')
 run("""()=>{
 for(let r=0;r<12;r++){
  const x=port(r)
  x.step=17;x.choice=r%2
  for(const reply of [null,0,1]){
   x.reply=reply
   for(const k of folioStops){
    const b=data.fight={saga:true,m:questId(r,k),first:true,result:'win',paid:true}
    finish()
    if(k===0&&reply==null){
      act('leafTurn')
      if(!find('replyInk:0'))throw Error('Missing reply '+r)
    }
    const p=folioStops.indexOf(k)
    for(const [n,[,line]] of bookLines(r,p).entries()){
     b.leaf=n;finish()
     if(!app.innerText.includes(line)||!find('unwrap'))throw Error('Page '+r+'/'+k+'/'+n)
    }
    if(reply!=null&&k===6&&!bookLines(r,p).some(row=>row[1]===crossingsBook[r][reply+3][2]))throw Error('Memory '+r)
    if(reply===null&&k===0){b.leaf=1;act('replyInk:'+r%2);if(x.reply!==r%2)throw Error('Choice '+r);x.reply=null}
   }
   notes(r)
   if(modal.innerText.includes('undefined')||modal.querySelectorAll('.boundStory').length!==3)throw Error('Notes '+r)
   modal.close()
  }
 }
 data.fight=null
 port(11).proof=false
 sagaAction('ending',2)
 if(chronicle().ends.includes(2))throw Error('Ending without all secrets')
 chronicle().ports.forEach(x=>x.proof=true)
 for(let i=0;i<3;i++){
  sagaAction('ending',i)
  if(!app.querySelector('.harbour.shot'+(i+1)))throw Error('Missing ending art')
  act('afterSailing:'+i)
  if(app.querySelectorAll('.returnMail p').length!==11)throw Error('Letters')
 }
}""")
 shot('ending')
 run("port(0).reply=1;data.fight={saga:true,m:28,first:true,result:'win',paid:true,leaf:1};finish()")
 shot('bakery')
 for w,h in [(320,568),(390,844),(844,390),(1280,720)]:
  p.set_viewport_size(dict(width=w,height=h))
  run("data.fight=null;port(0).step=1;chronicle().at=0;world().victories=8;home()")
  p.wait_for_timeout(350)
  missed=run("""()=>[...app.querySelectorAll('button')].filter(e=>e.offsetWidth).filter(e=>{
   const r=e.getBoundingClientRect()
   return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
  }).map(e=>e.dataset.do)""")
  assert not missed,(w,missed)
  run("port(0).reply=null;data.fight={saga:true,m:22,first:true,result:'win',paid:true,leaf:1};finish()")
  tap('replyInk:0')
  assert run("port(0).reply===0")
 assert not errors,errors
 print('36 scenes, both answers and skipped dialogue, old saves, journals, three endings, UI OK')
