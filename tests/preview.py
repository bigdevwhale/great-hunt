"""Record a staged encounter using the game's own effects and Web Audio bus."""
from pathlib import Path
import base64, time, subprocess, tempfile
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as d,sync_playwright() as pw:
 b=pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
 size=dict(width=1280,height=720)
 ctx=b.new_context(viewport=size,record_video_dir=d,record_video_size=size)
 p=ctx.new_page()
 start=time.monotonic()
 p.on('pageerror',lambda e: print(str(e)[:250]))
 p.goto((root/'Great-Hunt.html').as_uri())
 p.evaluate('document.fonts.ready')
 p.evaluate("""()=>{
  data.intro=2;data.wins=[0,1,2];home()
  soundReady()
  const dest=audio.createMediaStreamDestination()
  bus.connect(dest)
  window.chunks=[]
  window.recorder=new MediaRecorder(dest.stream)
  recorder.ondataavailable=e=>chunks.push(e.data)
  recorder.start()
 }""")
 offset=time.monotonic()-start
 def act(a):
  p.evaluate('k=>{const q=s=>document.querySelector(s);const sel=\'[data-do="\'+k+\'"]\';if(screen===\'reel\'&&!q(\'#app \'+sel)&&q(\'#app [data-do="reelDone"]\')){act(\'reelDone\')};const t=q((modal.open?\'#modal \':\'#app \')+sel);if(t){const d=t.closest(\'details\');if(d&&!d.open)d.open=true};if(!modal.open&&screen===\'home\'&&!app.classList.contains(\'aboard\')&&q(\'#app :is(.shipMenu,.galleyMast) \'+sel)&&!(t&&t.offsetWidth&&getComputedStyle(t).visibility!==\'hidden\'))act(\'quarters\')}',a)  # пункты каюты живут в меню за углом
  p.wait_for_function('!locked')
  p.locator('[data-do="'+a+'"]').first.click(timeout=5500)
  p.wait_for_function('!locked')
  p.wait_for_timeout(620)
 def pos(a):
  r=p.locator('[data-do="'+a+'"]').first.bounding_box()
  return r['x']+r['width']/2,r['y']+r['height']/2
 def drag(a,c):
  p.mouse.move(*pos(a));p.mouse.down()
  p.mouse.move(*pos(c),steps=14);p.mouse.up()
  p.wait_for_function('!locked')
  p.wait_for_timeout(690)
 p.wait_for_timeout(1400)
 act('map');p.wait_for_timeout(460)
 act('mission:3');p.wait_for_timeout(650)
 p.evaluate("""()=>{
   const normal=newFight
   newFight=(m,d)=>{
    const g=normal(m,d);g.turn=9;g.hand=[21,14,8,2,9];g.mana=9;g.boss=8;g.phase=2
    g.team[0]=unit(g,5);g.team[2]=unit(g,1);g.team[5]=unit(g,2)
    g.team.forEach(x=>{if(x)x.ready=true})
    g.enemy[0]=unit(g,17);g.enemy[1]=unit(g,12);g.enemy[3]=unit(g,1);g.enemy[3].ice=1
    return g
   }
 }""")
 act('start:3');p.wait_for_timeout(1350)
 drag('hand:0','enemy:0')
 drag('hand:0','ally:1')
 act('ally:0');act('enemy:0')
 act('end')
 act('hand:0');act('enemy:-1')
 act('ally:5')
 if p.evaluate('aim(data.fight,-1)'):act('enemy:-1')
 else:
  j=p.evaluate('data.fight.enemy.findIndex(u=>u?.id===0||u?.id===5)')
  if j>=0:act('enemy:'+str(j))
 if p.evaluate('!data.fight.result'):
  act('skill');act('enemy:-1')
 p.wait_for_timeout(1100);act('unwrap')
 p.wait_for_timeout(1900)
 raw=p.evaluate("""()=>new Promise(resolve=>{
  recorder.onstop=()=>{const r=new FileReader()
  r.onload=()=>resolve(r.result.split(',')[1]);r.readAsDataURL(new Blob(chunks))}
  recorder.stop()
 })""")
 wav=Path(d)/'sound.webm';wav.write_bytes(base64.b64decode(raw))
 path=p.video.path()
 p.close();ctx.close();b.close()
 subprocess.run(['ffmpeg','-loglevel','error','-y','-ss',str(offset),'-i',str(path),'-i',str(wav),'-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart','-shortest',str(root/'Hunt.mp4')],check=True)
 print('Preview OK')
