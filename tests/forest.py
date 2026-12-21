"""Check the reference triptych, card enlargement, and the actual deck UI."""
from pathlib import Path
import sys
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
assert (root/'art/myth/legends.png').read_bytes() == (root/'style-studies/ten/09.png').read_bytes()
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, reduced_motion='reduce')
    page.set_default_timeout(6000)
    page.context.set_offline(True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('requestfailed', lambda req: errors.append(req.url[:120]))
    page.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri(), timeout=50000)
    run = page.evaluate
    run("document.fonts.ready")
    run("data.intro=2;data.lessonState='done';home();act('deck')")

    def tap(key):
        scope = page.locator('dialog' if run('modal.open') else '#app')
        scope.locator('[data-do="'+key+'"]').first.tap()

    tap('view:1')
    page.screenshot(path=root/'tests/forest-detail.png')
    assert run("modal.querySelector('.full .card .legends')!==null")
    tap('illustration:1')
    assert run("modal.querySelector('.folioArt .legends')!==null")
    page.screenshot(path=root/'tests/forest-wolf.png')
    run('huntBack()')
    assert run("modal.querySelector('.full .card')!==null")
    tap('close')
    assert run("screen==='library'&&!modal.open&&draft.join()===data.deck.join()")
    page.set_viewport_size(dict(width=1120,height=554))
    run("""()=>{
       show('library',[1,16,14].map(id=>card(id)).join(''))
       app.style='display:flex;align-items:center;gap:4%;padding:5%;height:100%'
    }""")
    assert run("app.querySelectorAll('.card .legends').length===3")
    page.screenshot(path=root/'tests/forest-cards.png')
    assert not errors,errors
    browser.close()
    print('09 art, card detail, enlargement, back and deck OK')
