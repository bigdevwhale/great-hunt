"""Usability checks for the captain's log. Uses an isolated Chromium profile."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(has_touch=True)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_default_timeout(6000)
    page.goto((root / (sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri(), timeout=50000)
    run = page.evaluate
    run("data.intro=2;data.still=true;document.body.classList.add('still');home()")
    run("Promise.all(['PT','Story','K'].map(n=>document.fonts.load('16px '+n,'Путешествие')))")
    assert run("['PT','Story','K'].every(n=>document.fonts.check('16px '+n))")
    def tap(key):
        container = page.locator('dialog' if run('modal.open') else '#app')
        container.locator('[data-do="'+key+'"]').first.tap()
    def shot(name):
        page.wait_for_timeout(450)
        page.screenshot(path=root/'tests'/('journal-'+name+'.jpg'), quality=93)
    for w,h in [(320,568),(360,640),(393,851),(844,390),(1280,720)]:
        page.set_viewport_size(dict(width=w,height=h))
        run("data.fight=null;data.coffee=true;hearth().built=[0,1,2];frontier().active=1;home()")
        page.wait_for_timeout(400)
        missed=run("""()=>[...app.querySelectorAll('button')].filter(e=>e.offsetWidth).filter(e=>{
          const r=e.getBoundingClientRect()
          return !e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        }).map(e=>e.dataset.do)""")
        assert not missed, (w,missed)
        if w==844: shot("wide")
        run("begin(3)")
        for n in range(1,10):
            run("n=>{data.fight.hand=[8,18,14,9,10,5,11,13,16].slice(0,n);board()}",n)
            assert not page.locator(".mat .weather").count()
            bad=run("""()=>[...app.querySelectorAll('.hand .card,.handPage,.hand .cost,.player button')].filter(e=>{
                const r=e.getBoundingClientRect()
                return r.x< -1||r.right>innerWidth+1||r.bottom>innerHeight+1||r.top<0
            }).map(e=>[e.className,e.getBoundingClientRect().x])""")
            assert not bad,(w,n,bad)
        if w==393: shot('hand')
        print('Cabin and all hand sizes OK',w)
    page.set_viewport_size(dict(width=390,height=844))
    run("data.fight=null;hearth().built=[];frontier().active=-1;data.coffee=false;home()")
    shot('cabin')
    tap('quarters');tap('settings')
    shot('controls')
    tap('sound')
    assert page.locator('[data-do=music]').is_disabled()
    tap('sound');tap('close')
    tap('album');shot('album')
    tap('shelf:12')
    assert run("shelfSchool===12 && app.querySelector('.chosen').getBoundingClientRect().left>0")
    tap('home');tap('deck');shot('deck')
    tap('minus:0');tap('view:0');tap('close');tap('plus:0')
    tap('sort:-2')
    assert run("draft.length===30 && filter===-2")
    tap('save');tap('quarters');tap('atlas');tap('island:0')
    if run("screen==='reel'"):tap('reelDone')
    shot('map')
    tap('focusQuest');tap('inspectChart');tap('close');tap('storySite:0')
    assert run("modal.classList.contains('drawer')")
    tap('close');tap('atlas');tap('home');tap('quarters');tap('guild')
    shot('guild')
    for tab,item in [(1,'jobs'),(2,'arena'),(0,'badges')]:
        tap('portTab:'+str(tab))
        assert run("!!find('"+item+"')")
    tap('badges')
    shot('badges')
    assert not errors,errors
    browser.close()
    print('Journal, fonts, album, deck, map and badges OK')
