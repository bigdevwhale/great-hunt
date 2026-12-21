"""Capture the actual combat presentation on a deterministic clock at 30 fps."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import subprocess,sys
root=Path(__file__).resolve().parents[1]
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch()
 p=b.new_page(viewport=dict(width=390,height=844),device_scale_factor=2,has_touch=True)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.clock.install(time=1700000000)
 p.clock.pause_at(1700000010)
 p.goto((root/(sys.argv[1] if len(sys.argv)>1 else 'index.html')).as_uri())
 p.evaluate("document.fonts.ready")
 p.evaluate("""()=>{
  data.intro=2;data.sound=false;home()
  const b=data.fight=newFight(questId(0,16),startDeck(),{saga:true})
  b.mana=b.turn=10;b.boss=32;b.hp=23
  b.hand=[1,21,10,8,2];b.deck=[3,9,0,14,5,7,2,13,6,12,5,4,0,14]
  b.enemy=[unit(b,12),unit(b,7),unit(b,3),unit(b,4),null,null,null,null]
  b.team=[null,unit(b,0),null,unit(b,12),null,unit(b,2),null,null]
  b.team[5].ready=true
  board()
  window.syncAnimations=()=>{
   for(const a of document.getAnimations()){
    if(a.playState==='finished')continue
    if(a.base==null){a.base=performance.now();a.pause()}
    const age=performance.now()-a.base
    if(age>=a.effect.getComputedTiming().endTime){a.finish();continue}
    a.currentTime=age
   }
  }
  syncAnimations()
 }""")
 encoder=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate','30','-vcodec','mjpeg','-i','-','-pix_fmt','yuv420p','-c:v','libx264','-preset','veryfast','-crf','17','-movflags','+faststart',str(root/'Hunt-Combat.mp4')],stdin=subprocess.PIPE)
 plan={30:'hand:0',43:'ally:0',67:'ally:0',80:'enemy:1',110:'ally:5',121:'enemy:0',150:'hand:0',164:'enemy:2',206:'hand:0',219:'cast',250:'hand:0',264:'enemy:-1',303:'end'}
 try:
  for frame in range(420):
   if frame in plan:
    assert p.evaluate('!locked'),frame
    p.evaluate('a=>act(a)',plan[frame])
   p.clock.run_for(34 if frame%3==0 else 33)
   p.evaluate('syncAnimations()')
   if errors: raise Exception(errors)
   shot=p.screenshot(type='jpeg',quality=93)
   encoder.stdin.write(shot)
   if frame in (50,86,125,179,340):
    (root/'tests'/('motion-'+str(frame)+'.jpg')).write_bytes(shot)
  assert p.evaluate('data.fight.turn===11&&!locked')
 finally:
  encoder.stdin.close()
  assert encoder.wait()==0
  b.close()
 print('Combat playback OK')
