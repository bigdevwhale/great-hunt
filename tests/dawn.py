"""Fresh install, upgrade, player gestures, reward and cabin destinations."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
url=(root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri()
with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport=dict(width=390,height=844),has_touch=True)
    p.set_default_timeout(6200)
    p.set_default_navigation_timeout(55000)
    p.context.set_offline(True)
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.on('requestfailed',lambda r: errors.append(r.url[:120]))
    p.goto(url)
    run=p.evaluate
    run('document.fonts.ready')
    def tap(key):
        p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
        p.wait_for_function('!locked')
        scope=p.locator('dialog' if run('modal.open') else '#app')
        scope.locator('[data-do="'+key+'"]').first.tap()
    def shot(name):
        p.wait_for_timeout(720)
        p.screenshot(path=root/'tests'/('dawn-'+name+'.png'))
    assert run("screen==='frontispiece'")
    for w,h in [(320,568),(844,390),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        assert run("""()=>{const r=find('world:0').getBoundingClientRect()
          return r.width>=300&&r.height>=389&&app.scrollHeight===innerHeight}""")
        if w==844:shot('wide')
    tap('world:0');tap('intro:0')
    p.locator('.openingArt').tap()
    assert run("data.openingPage===1")
    tap('intro:2');tap('intro:3');tap('view:1')
    tap('close');tap('firstDraw')
    assert run("data.fight.lesson && sel.i===0")
    shot('opening-move')
    def point(cmd):
        return run("key=>{const r=center(find(key));return [r.x,r.y]}",cmd)
    p.mouse.move(*point('hand:0'));p.mouse.down()
    p.mouse.move(*point('ally:2'),steps=16);p.mouse.up()
    p.wait_for_function('!locked&&data.fight.team[2]?.id===3')
    tap('lessonSkip');tap('lessonHome')
    run("data.coins=146;port(0).step=2;delete data.seenDawn;save()")
    p.reload()
    assert run("screen==='frontispiece'&&app.innerText.includes('Вернуться на борт')")
    tap('home')
    assert run("data.coins===146&&port(0).step===2")
    p.reload()
    assert run("screen==='home'")
    tap('worlds');tap('home')
    tap('quarters');tap('workshop');tap('boardtype:1')
    assert run("world().table===1")
    tap('mount:1');tap('close');tap('fireplace');shot('fire')
    tap('close');tap('table')
    run('port(0).step=0;home()')
    tap('resumeRoute:0');tap('sailTo:22')
    assert run("data.fight.m===22")
    p.reload()
    assert run("screen==='battle'")
    run("data.fight.result='win';finish()")
    tap('leafTurn');tap('replyInk:0');tap('unwrap')
    p.wait_for_selector('.prizeStage')
    card=run('data.fight.gift')
    tap('giftSwap:'+str(card))
    if not p.locator('[data-do="swapWith:0"]').is_visible():p.locator('.otherSwaps summary').tap()
    tap('swapWith:0')
    assert run("data.deck.length===30 && data.deck.includes(data.fight.gift)")
    amount=run("data.coins")
    p.reload()
    assert run("data.coins") == amount
    tap('sagaNext')
    assert run("screen==='saga'&&!!find('sailTo:'+questId(0,2))")
    assert not errors,errors
    print('Cover, first play, old save, cabin items, reward swap, resume OK')
    browser.close()
