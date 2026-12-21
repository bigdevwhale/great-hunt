"""Exercise the prologue, chapter shortcuts and read-only story archive offline."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(7000)
    page.set_default_navigation_timeout(55000)
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda req: errors.append(req.url[:120]))
    page.goto((root / (sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
    run = page.evaluate
    run('document.fonts.ready')

    def tap(key):
        page.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',key)  # пункты каюты живут в меню за углом
        page.wait_for_function('!locked')
        scope = page.locator('dialog' if run('modal.open') else '#app')
        scope.locator('[data-do="'+key+'"]').first.tap()

    def shot(name):
        page.screenshot(path=root/'tests'/('tide-'+name+'.png'))

    assert run("screen==='frontispiece'")
    shot('title')
    tap('world:0');tap('intro:0')
    for i in range(4):
        if i:
            tap('intro:'+str(i))
        if i == 2:
            page.reload()
        assert run('app.querySelector("h1").textContent') == run('openingPages['+str(i)+'][2]')
        for w,h in [(320,568),(844,390),(390,844)]:
            page.set_viewport_size(dict(width=w,height=h))
            if i==3:
                assert run("app.querySelectorAll('.firstHand .card').length===3 && [...app.querySelectorAll('.firstHand .card')].every(c=>c.offsetWidth>50)"),(w,h)
            assert run("""()=>[...app.querySelectorAll('button')].every(e=>{
              const r=e.getBoundingClientRect()
              return r.left>=0 && r.right<=innerWidth+1 && r.bottom<=innerHeight+1 &&
                e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
            })"""),(i,w)
        shot('opening'+str(i))
    run('huntBack()')
    for count in range(1,4):
        page.locator('.openingArt').tap()
        if count<3:
            assert run('Number(app.querySelector(".egg").dataset.count)') == count
    assert run('data.openingPage===3')
    run('huntBack()')
    tap('intro:3')
    tap('takeSprout')
    assert run('data.fight.lesson && data.intro===2 && !data.openingPage')
    tap('lessonSkip')
    tap('lessonHome')
    tap('storyMenu')
    assert run('!app.querySelector("details")')
    tap('island:0')
    tap('chapterStory:0')
    run('huntBack()')
    assert run('screen==="saga"&&!!find("sailTo:22")')
    tap('sailTo:22')
    run("data.fight.result='win';finish()")
    run('huntBack()')
    assert run('!data.fight.opened')
    tap('leafTurn')
    tap('replyInk:1')
    tap('unwrap')
    page.wait_for_selector('.prizeStage')
    for w,h in [(390,844),(320,568),(844,390)]:
        page.set_viewport_size(dict(width=w,height=h))
        assert run('''()=>{const r=app.querySelector('.loot .card').getBoundingClientRect()
          return r.width>90&&r.x>0&&r.right<=innerWidth&&r.y>=0&&r.bottom<=innerHeight+1}'''),(w,h)
    page.set_viewport_size(dict(width=390,height=844))
    shot('reward')
    tap('battleNews');tap('close')
    tap('dock')
    tap('storyMenu')
    shot('story')
    assert run('app.innerText.includes(crossingsBook[0][4][0])')
    page.locator('summary').first.tap()
    assert run('app.innerText.includes(crossingsBook[0][4][1])')
    before = run('[data.deck,data.coins,world().victories,port(0).step,port(0).reply]')
    tap('replay:0')
    tap('replay:1')
    assert run("screen==='replay'&&!find('replyInk:1')&&!find('unwrap')")
    tap('replay:2')
    assert run("!!app.querySelector('.flight.shot2')")
    run('huntBack();huntBack();huntBack()')
    assert run("app.classList.contains('storyIndex')&&!data.fight")
    tap('revisitIntro')
    for i in range(1,4):
        tap('readIntro:'+str(i))
    tap('home')
    page.reload()
    assert run('screen==="home"&&!data.fight')
    assert run('[data.deck,data.coins,world().victories,port(0).step,port(0).reply]') == before
    run("""()=>{for(const r of realms){const x=port(r.r);x.step=17;x.choice=1;x.reply=r.r%2}
      for(let r=0;r<12;r++){
        storyMenu(r)
        if(app.querySelectorAll('details').length!==3 || app.innerText.includes('undefined')) throw Error('Chapter '+r)
        for(let part=0;part<3;part++){
          replayScene(9*r+part*3)
          if(screen!=='replay'||(!app.querySelector('.actor')&&!app.querySelector('.flight'))||find('unwrap'))throw Error('Replay '+r+'/'+part)
        }
      }
      storyMenu(11)}""")
    tap('storyMenu:10')
    assert run('app.innerText.includes(realms[10].name)')
    assert not errors, errors
    print('Prologue, suspend, first choice, read-only replay and all 12 chapters OK')
    browser.close()
