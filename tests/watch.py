"""Verify the standalone screen without network or campaign storage."""
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 for w,h in [(360,780),(320,568),(393,851),(412,915),(768,1024),(844,390),(640,360),(1280,720),(1366,768)]:
  p=b.new_page(viewport=dict(width=w,height=h),device_scale_factor=3 if w==360 else 1,has_touch=True,reduced_motion="reduce")
  p.set_default_timeout(3400)
  errors=[]
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('requestfailed',lambda r: errors.append(r.url[:60]))
  p.context.set_offline(True)
  p.goto((root/'Great-Hunt-Watch.html').as_uri())
  run=p.evaluate
  run("document.fonts.ready")
  assert run("""async()=>{
    for(const el of document.querySelectorAll('.plate,.deal .art')){
     const style=getComputedStyle(el).backgroundImage
     const url=style.match(/url\\("([^"]+)"\\)/)?.[1]
     if(!url?.startsWith('data:image/'))return false
     const img=new Image()
     img.src=url
     await img.decode()
     if(!img.naturalWidth)return false
    }
    return true
  }""")
  def tap(s):
   p.locator(s).tap()
  def check():
   result=run("""()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect()
    const hand=[...document.querySelectorAll('.deal .card')].map(e=>e.getBoundingClientRect())
    const issues=[]
    if(rect('#quote').bottom>Math.min(...hand.map(r=>r.y)))issues.push("dialogue")
    if(rect('#ability').top<Math.max(...hand.map(r=>r.bottom))-2)issues.push("ability")
    if(rect('#confirm').bottom>innerHeight||rect('#ability').bottom>rect('#confirm').top)issues.push("cta")
    for(let e of document.querySelectorAll('#watch button:enabled')){
      const r=e.getBoundingClientRect()
      if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))issues.push(e.id||e.dataset.do)
    }
    return issues
   }""")
   assert not result,(w,h,result,run('quote.textContent'))
  check()
  if w==360:
   p.screenshot(path=root/'tests'/'watch-phone.png')
  if w==393:
   p.screenshot(path=root/'tests'/'watch-preview.png')
  if w==844:
   p.screenshot(path=root/'tests'/'watch-wide.png')
  for tag in ['#log','#rules']:
   tap(tag)
   tap('#back')
  tap('#cup')
  check()
  for i in [0,2,1]:
   select='[data-do="pick:'+str(i)+'"]'
   tap(select)
   check()
   tap(select)
   assert run("dialog.open&&dialog.querySelector('h2').textContent===units[picked].name")
   tap('#return')
   tap('#confirm')
   check()
   assert run("complete&&picked==="+str(i))
   tap('#confirm')
  assert not errors,errors
  assert run("localStorage.length===0")
  print(w,h,'OK')
  p.close()
