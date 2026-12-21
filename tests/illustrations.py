"""Verify the collection, map and ship artwork from the actual game UI."""
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
errors = []
with sync_playwright() as pw:
    browser = pw.chromium.launch()
    page = browser.new_page(viewport=dict(width=924, height=920))
    page.on('pageerror', lambda e: errors.append(str(e)[:200]))
    page.on('requestfailed', lambda req: errors.append(req.url[:160]))
    page.goto((root / (sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
    page.evaluate('document.fonts.ready')
    page.evaluate("""() => {
        if (!document.fonts.check('16px K')) throw Error('Missing Kurale')
        show('library', cards.filter(c=>!c.path).map(c=>card(c.id)).join('') +
            [1099,1101,1102,1103,1104,1197,1198,1199,1200,1201,...realms.map(w=>700+w.r)].map(art).join(''))
        app.style.cssText='display:grid;grid-template-columns:repeat(6,1fr);padding:22px;gap:20px;align-content:start'
    }""")
    page.evaluate("""async ()=>{
        const all=[...document.querySelectorAll('#app .art')]
        const unique=new Set()
        const sheets=new Map()
        for(const el of all){
            const style=getComputedStyle(el)
            if(style.backgroundImage==='none')throw Error('Missing '+el.className)
            const pos=style.backgroundPosition.split(' ').map(parseFloat)
            if(pos.some(p=>!(p>=0&&p<=100))) throw Error('Position outside atlas')
            const key=el.className+style.backgroundPosition
            if(el.closest('.card:not(.heirloom,.charter)')){
               if(unique.has(key))throw Error('Duplicate art '+key)
               unique.add(key)
            }
            if(!sheets.has(el.className))sheets.set(el.className,style.backgroundImage.slice(5,-2))
        }
        if(unique.size!==294||cards.length!==689)throw Error('Incomplete collection '+unique.size)
        const charters=cards.filter(c=>c.charter)
        if(charters.length!==15||charters.some(c=>art(c.id)!==art(c.portrait))) throw Error('Charter portrait mismatch')
        const relics=cards.filter(c=>c.heirloom)
        if(relics.length!==20||relics.some(c=>art(c.id)!==art(c.portrait))) throw Error('Relic portrait mismatch')
        if(cards.filter(c=>c.path).some(c=>art(c.id)!==art(kinId(c.realm,c.face))))throw Error('Path art mismatch')
        for (const [sheet,url] of sheets){
            const img=new Image()
            img.src=url
            await img.decode()
            if(!img.naturalWidth)throw Error('Failed to decode '+sheet)
        }
    }""")
    page.evaluate("""() => {
        app.innerHTML=[1,16,14,18,19,21,0,2,7,10,15,17,25,36,39,46,49,54,61,64,68,81,86,96].map(i=>card(i)).join('')
    }""")
    page.wait_for_timeout(450)
    page.screenshot(path=root/'tests'/'myth-cards.jpg',quality=95)
    page.set_viewport_size(dict(width=390,height=844))
    page.evaluate("()=>{app.removeAttribute('style');data.intro=2;home()}")
    page.wait_for_timeout(600)
    page.screenshot(path=root/'tests'/'myth-cabin.jpg',quality=94)
    page.evaluate("()=>{chart()}")
    page.wait_for_timeout(600)
    page.screenshot(path=root/'tests'/'myth-route.jpg',quality=94)
    page.evaluate("""() => {
        begin(1)
        const b=data.fight
        b.turn=6;b.mana=5;b.hp=23;b.boss=27
        b.enemy=[unit(b,7),null,unit(b,3),unit(b,15),null,unit(b,4),null,null]
        b.team=[unit(b,0),unit(b,1),null,null,unit(b,2),null,null,null]
        b.hand=[10,14,11,8];board()
    }""")
    page.wait_for_timeout(1550)
    page.evaluate("""async () => {
        for (const [selector,pseudo] of [['.crest',null],['.health','::before'],['.health i',null],['.mat',null],['.stock',null]]){
            const css=getComputedStyle(document.querySelector(selector),pseudo)
            if(!css.backgroundImage.startsWith('url(')) throw Error('Missing battle texture '+selector)
            const img=new Image()
            img.src=css.backgroundImage.slice(5,-2)
            await img.decode()
        }
    }""")
    page.screenshot(path=root/'tests'/'myth-duel.jpg',quality=95)
    assert not errors,errors
    print('294 distinct images, 20 relic portraits, 360 forms and bonus portraits OK')
    browser.close()
