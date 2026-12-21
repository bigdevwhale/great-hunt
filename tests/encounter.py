"""Check the first hunt, combat feedback and skippable boss reveal offline."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
url = (root / (sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    p = browser.new_page(viewport=dict(width=390, height=844), has_touch=True)
    p.context.set_offline(True)
    errors = []
    p.on('pageerror', lambda e: errors.append(str(e)))
    p.on('requestfailed', lambda r: errors.append(r.url[:100]))
    p.goto(url, timeout=60000)
    run = p.evaluate
    run("document.fonts.ready")
    run("""()=>{data.intro=2;data.lessonState='done';data.sound=false;home()
        port(0).step=16;port(0).choice=1;island(0);act('sailTo:38')
        for(const a of app.querySelector('.lordEntrance').getAnimations({subtree:true})){
            a.pause();a.currentTime=900
        }
    }""")
    assert run("app.querySelector('.lordEntrance').innerText.includes('Домовой карп')&&!document.querySelector('.ghost')")
    p.screenshot(path=root/'tests'/'encounter-lord.png')
    p.locator('.lordEntrance').tap()
    assert run("!app.querySelector('.lordEntrance')&&!sel&&!locked")
    run("""()=>{data.fight=null;island(0);act('sailTo:22')}""")
    assert run('data.fight.hand.some(id=>cards[id].h&&cards[id].cost===1)')
    p.wait_for_timeout(900)
    run("""()=>{const b=data.fight
        b.enemy[0]=unit(b,12);b.enemy[0].ice=1;b.enemy[6]=unit(b,4)
        b.team[0]=unit(b,1);b.team[0].h=1;b.team[5]=unit(b,2);b.team[5].ready=true
        b.team[2]=unit(b,5);b.mana=b.turn=10;b.hp=21;b.hand=[8,9,10,5,11,14,3];board()
    }""")
    for w,h in [(320,568),(844,390),(1280,720),(390,844)]:
        p.set_viewport_size(dict(width=w,height=h))
        p.wait_for_timeout(250)
        assert run("""()=>[...app.querySelectorAll('.slot,.hand .card,.handPage')].every(e=>{
            const r=e.getBoundingClientRect()
            return e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })"""),w
        if w==390:
            p.screenshot(path=root/'tests'/'encounter-board.png')
            assert run("app.querySelector('.slot.occupied .art').offsetWidth>=70")
    def tap(key):
        p.locator('#app [data-do="'+key+'"]').first.tap()
        p.wait_for_function('!locked')
    tap('hand:0');tap('enemy:-1')
    assert run('data.fight.boss===20')
    tap('hand:0');tap('enemy:6')
    assert run('!data.fight.enemy[6]')
    tap('hand:0');tap('cast')
    assert run('data.fight.hp===26')
    tap('ally:0');tap('enemy:0')
    assert run('!data.fight.enemy[0]')
    p.wait_for_timeout(1100)
    assert not p.locator('.paintFx,.ghost,.float').count()
    p.emulate_media(reduced_motion='reduce')
    run("data.fight=null;island(0);act('sailTo:38')")
    assert run("screen==='battle'&&!app.querySelector('.lordEntrance')&&!document.querySelector('.ghost')")
    assert not errors,errors
    browser.close()
    print('Boss, first hand, target positions, combat effects and reduced motion OK')
