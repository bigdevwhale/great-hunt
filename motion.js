'use strict'
// Sound design. Noise is generated once and shaped into wind, felt, paper and string sounds.
let bus,noise,wind,pad
function soundReady(){
 if(!data.sound||!window.AudioContext||document.hidden)return false
 try{
  if(!audio){
   audio=new AudioContext()
   bus=audio.createGain();bus.gain.value=.53
   const limit=audio.createDynamicsCompressor()
   bus.connect(limit);limit.connect(audio.destination)
   noise=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate)
   const raw=noise.getChannelData(0)
   for(let i=0;i<raw.length;i++)raw[i]=Math.random()*2-1
   const breeze=audio.createBufferSource(),filter=audio.createBiquadFilter()
   wind=audio.createGain();wind.gain.value=0
   filter.type='lowpass';filter.frequency.value=560
   breeze.buffer=noise;breeze.loop=true;breeze.connect(filter);filter.connect(wind);wind.connect(bus);breeze.start()
   const lfo=audio.createOscillator(),depth=audio.createGain()
   lfo.frequency.value=.11;depth.gain.value=175;lfo.connect(depth);depth.connect(filter.frequency);lfo.start()
   pad=setInterval(score,95)
  }
  wind.gain.setTargetAtTime(data.ambient===false?0:screen==='battle'?.13:.08,audio.currentTime,.5)
  if(audio.state==='suspended')audio.resume().catch(()=>{})
  return true
 }catch{return false}
}
function quiet(){if(audio&&audio.state==='running')audio.suspend()}
function envelope(level,duration,t,attack=.005){
 const g=audio.createGain()
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(level,t+attack)
 g.gain.exponentialRampToValueAtTime(.0001,t+duration);g.connect(bus);return g
}
function note(freq,vol=.16,len=.45,delay=0,wave='sine',end=1,attack=.005){
 const t=audio.currentTime+delay,o=audio.createOscillator()
 o.type=wave;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*end,t+len)
 o.connect(envelope(vol,len,t,attack));o.start(t);o.stop(t+len)
}
function hiss(freq,len,volume,delay=0){
 const t=audio.currentTime+delay,s=audio.createBufferSource(),fil=audio.createBiquadFilter()
 s.buffer=noise;fil.type='bandpass';fil.frequency.setValueAtTime(freq,t);fil.frequency.exponentialRampToValueAtTime(freq*.34,t+len)
 s.connect(fil);fil.connect(envelope(volume,len,t,.014));s.start(t,.1);s.stop(t+len)
}
function tone(...notes){
 if(!soundReady())return
 notes.forEach((f,i)=>{note(f,.115,.85,.085*i);note(f*2.004,.055,.34,i*.085);note(f*3,.015,.18,i*.085)})
}
function sfx(name){
 if(!soundReady())return
 switch(name){
 case 'draw':hiss(5300,.22,.21);hiss(1400,.11,.14,.13);break
 case 'swing':hiss(820,.16,.17,.068);hiss(2400,.085,.12,.125);break
 case 'loose':hiss(3700,.12,.19);note(626,.15,.13,0,'triangle',.36);break
 case 'place':note(214,.26,.12,0,'triangle',.41);hiss(960,.1,.2);note(648,.05,.22,.036);break
 case 'hit':note(138,.43,.21,0,'triangle',.32);hiss(840,.19,.38);hiss(3300,.055,.12);break
 case 'ice':hiss(6200,.65,.26);tone(1320,2093,1568);break
 case 'bell':for(const [f,v] of [[220,.28],[441,.17],[607,.075],[1180,.04]])note(f,v,2);break
 case 'boss':note(126,.48,.87,0,'triangle',.25);hiss(430,.85,.63);break
 case 'fire':hiss(2600,.54,.42);note(430,.1,.44,0,'triangle',.33);break
 case 'heal':tone(392,494,587,784);break
 case 'cup':hiss(1200,.65,.13);note(910,.08,1,.29);note(1430,.06,.65,.3);break
 default:note(390,.15,.09,0,'triangle',.65);hiss(1900,.065,.09)
 }
}
document.addEventListener('visibilitychange',()=>document.hidden?quiet():soundReady())
const reduced=()=>data.still||matchMedia('(prefers-reduced-motion: reduce)').matches
const wait=ms=>new Promise(resolve=>setTimeout(resolve,reduced()?0:ms))
const find=a=>app.querySelector('[data-do="'+a+'"]')
const clone=o=>JSON.parse(JSON.stringify(o))
function center(el){
 const r=el.getBoundingClientRect()
 return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}
}
function motion(el,frames,duration,delay=0){
 if(!el||reduced())return
 return el.animate(frames,{duration,delay,easing:'cubic-bezier(.23,.72,.28,1)',fill:'backwards'})
}
function ghost(el){
 const r=center(el),copy=el.cloneNode(true)
 copy.removeAttribute('data-do');copy.setAttribute('aria-hidden','true')
 copy.querySelectorAll('.exchange,.preview').forEach(n=>n.remove())
 copy.classList.remove('target','over','chosen','ready','summon','peek','lift')
 copy.classList.add('ghost')
 Object.assign(copy.style,{width:r.w+'px',height:r.h+'px',left:r.x-r.w/2+'px',top:r.y-r.h/2+'px'})
 document.body.append(copy)
 return copy
}
function fly(copy,frames,ms,delay=0){
 const animation=motion(copy,frames,ms,delay)
 if(animation)animation.onfinish=()=>copy.remove()
 else copy.remove()
}
// Time the contact frame explicitly. Easing a whole multi-keyframe animation
// makes its impact land before the sound on fast screens.
const liftEase='cubic-bezier(.16,.76,.25,1)',dashEase='cubic-bezier(.55,.02,.84,.38)'
function pose(offset,transform,easing=liftEase,opacity=1){return {offset,transform,easing,opacity}}
function travel(x,y,scale=1,angle=0,tilt=0){
 return 'translate3d('+x+'px,'+y+'px,0) perspective(680px) rotateZ('+angle+'deg) rotateX('+tilt+'deg) scale('+scale+')'
}
function timed(el,frames,duration,delay=0,remove=false){
 if(!el)return
 if(reduced()){if(remove)el.remove();return}
 const a=el.animate(frames,{duration,delay,fill:'backwards',easing:'linear'})
 if(remove)a.onfinish=a.oncancel=()=>el.remove()
 return a
}
const ink={
 fire:['#ff8344','#ffcb6e','#fff2c5'],ice:['#5abcc6','#bdf5f6','#fffcda'],
 leaf:['#719a73','#c9ce7a','#fae9a1'],heal:['#52ad91','#b7edbd','#fff6c4'],
 coins:['#cb7931','#ffca62','#fff4ba'],thorn:['#a89a51','#dfbd6b','#fff5cd'],
 arrow:['#9f6334','#e9c478','#fff8d8'],melee:['#c74a30','#faad4d','#fff8d8']
}
// Small local canvases keep the texture of the paintings visible behind the sparks.
function paintFx(x,y,w,h,ms,render){
 if(reduced()||document.hidden)return
 const layer=document.createElement('canvas'),dpr=Math.min(devicePixelRatio||1,2)
 layer.className='paintFx';layer.width=Math.ceil(w*dpr);layer.height=Math.ceil(h*dpr)
 Object.assign(layer.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'})
 const ctx=layer.getContext('2d')
 if(!ctx)return
 ctx.scale(dpr,dpr);document.body.append(layer)
 const start=performance.now()
 function frame(time){
  const u=Math.min(1,Math.max(0,(time-start)/ms))
  if(u>=1||!layer.isConnected||document.hidden||reduced()){layer.remove();return}
  ctx.clearRect(0,0,w,h);ctx.save();render(ctx,u);ctx.restore()
  requestAnimationFrame(frame)
 }
 frame(start)
}
function focusOf(el){return el?.querySelector('.cameo')||el}
function flourish(el,type='coins',mode='seal',direction=0){
 if(!el||reduced())return
 const t=center(focusOf(el)),size=Math.max(42,Math.min(104,t.w)),R=size*1.52
 const colors=ink[type]||ink.coins,hit=mode==='hit',cut=mode==='cut',fall=mode==='fade'
 paintFx(t.x-R,t.y-R,R*2,R*2,fall?540:hit||cut?340:500,(ctx,u)=>{
  ctx.translate(R,R);ctx.scale(size,size)
  const out=1-(1-u)**3,r=.23+out*(hit?.49:.54)
  ctx.rotate(direction)
  if(!fall){
   ctx.globalAlpha=(1-u)**2*.81
   const wash=ctx.createRadialGradient(0,0,0,0,0,r)
   wash.addColorStop(0,colors[2]);wash.addColorStop(.4,colors[1]+'9c');wash.addColorStop(1,colors[0]+'00')
   ctx.fillStyle=wash;ctx.fillRect(-r,-r,2*r,2*r)
  }
  ctx.globalAlpha=(1-u)**1.4
  ctx.lineWidth=.006+.024*(1-u)**3;ctx.strokeStyle=colors[2]
  if(hit||cut){
   ctx.save()
   ctx.strokeStyle=colors[1];ctx.lineWidth=.055*(1-u)
   ctx.beginPath();ctx.arc(0,0,r,-1.15,1.15);ctx.stroke()
   ctx.strokeStyle=colors[2];ctx.lineWidth=.018
   ctx.beginPath();ctx.arc(0,0,r*.91,-1.4,1.4);ctx.stroke()
   ctx.restore()
  }
  if(cut){
   ctx.save();ctx.rotate(-.8)
   ctx.fillStyle=colors[2]
   ctx.beginPath();ctx.moveTo(-.9+out*.6,-.36);ctx.quadraticCurveTo(.12,.21,.9,.16)
   ctx.quadraticCurveTo(.05,.4-u*.25,-.9+out*.6,-.36);ctx.fill();ctx.restore()
  }
  for(let n=0;n<8;n++){
   ctx.rotate(Math.PI/4)
   if(!hit&&!cut&&!fall){
    ctx.save();ctx.rotate(.55*out)
    ctx.beginPath();ctx.arc(0,0,r,.04,.74);ctx.stroke()
    ctx.beginPath();ctx.arc(0,0,r*.91,.15,.64);ctx.stroke()
    ctx.fillStyle=colors[1];ctx.beginPath()
    ctx.moveTo(r-.08,0);ctx.lineTo(r,.024);ctx.lineTo(r+.068,0);ctx.lineTo(r,-.024);ctx.fill();ctx.restore()
   }else if(!fall){
    ctx.fillStyle=colors[n%2+1]
    ctx.beginPath();ctx.moveTo(.12+out*.42,0);ctx.lineTo(r,-.026*(1-u))
    ctx.lineTo(r+out*(n%2?.34:.12),.01);ctx.lineTo(r,.033*(1-u));ctx.fill()
   }
  }
 })
}
// A brief silhouette at contact remains visible when the target leaves the board.
function impactMark(el,kind,angle=0){
 if(!el||reduced())return
 const {x,y,w}=center(focusOf(el)),size=Math.min(94,Math.max(46,w)),R=size*1.35
 const tint=ink[kind]||ink.coins
 paintFx(x-R,y-R,2*R,2*R,kind==='melee'?295:455,(ctx,u)=>{
  const out=1-(1-u)**3
  ctx.translate(R,R);ctx.scale(size,size);ctx.rotate(angle)
  ctx.globalAlpha=Math.min(1,1.65*(1-u))
  ctx.lineCap='round';ctx.lineJoin='round'
  ctx.strokeStyle=tint[2];ctx.fillStyle=tint[1]
  if(kind==='melee'||kind==='arrow'){
   // Ink crescents open along the striking direction.
   for(const side of [-1,1]){
    ctx.save();ctx.scale(1,side)
    ctx.beginPath();ctx.moveTo(-.53+out*.8,.04)
    ctx.quadraticCurveTo(.12+out*.6,.08,.34+out*.37,.19+.52*out)
    ctx.quadraticCurveTo(.04+out*.48,.18,-.53+out*.8,.04)
    ctx.fill();ctx.lineWidth=.016;ctx.stroke();ctx.restore()
   }
  }else if(kind==='heal'){
   ctx.translate(0,-out*.48)
   ctx.lineWidth=.09*(1-u*.6);ctx.beginPath()
   ctx.moveTo(-.16,0);ctx.lineTo(.16,0);ctx.moveTo(0,-.16);ctx.lineTo(0,.16);ctx.stroke()
  }else{
   ctx.rotate(out*.4);ctx.scale(.45+.65*out,.45+.65*out)
   for(let j=0;j<6;j++){
    ctx.rotate(Math.PI/3)
    if(kind==='ice'){
     ctx.lineWidth=.032*(1-u*.6);ctx.beginPath()
     ctx.moveTo(.1,0);ctx.lineTo(.74,0)
     for(const side of [-1,1]){
      ctx.moveTo(.34,0);ctx.lineTo(.54,.18*side)
      ctx.moveTo(.52,0);ctx.lineTo(.64,.1*side)
     }
     ctx.stroke()
    }else{
     ctx.beginPath();ctx.moveTo(.28,-.12);ctx.quadraticCurveTo(.49,-.18,.85,.23)
     ctx.quadraticCurveTo(.55,.02,.28,.08);ctx.fill()
    }
   }
  }
 })
}
function burst(el,type,n=12){
 if(!el||reduced())return
 const {x,y,w}=center(focusOf(el)),colors=ink[type]||ink.coins
 const scale=Math.min(84,Math.max(w,46)),R=scale*1.55
 const bits=Array.from({length:Math.min(22,n)},(_,i)=>{
  const a=i*2.4+Math.random()*.4,speed=(.28+Math.random()*.94)*scale
  return {x:Math.cos(a)*speed,y:Math.sin(a)*speed*.7-scale*.32,angle:a,r:1+Math.random()*2,life:.52+Math.random()*.47}
 })
 paintFx(x-R,y-R,2*R,2*R,630,(ctx,u)=>{
  ctx.translate(R,R)
  bits.forEach((v,i)=>{
   const p=u/v.life
   if(p>=1)return
   const d=1-(1-p)**3
   ctx.save();ctx.globalAlpha=Math.min(1,2*(1-p))
   ctx.translate(v.x*d,v.y*d+scale*p*p*(type==='heal'?-.34:.89))
   ctx.rotate(v.angle+p*(i%2?3:-3))
   ctx.fillStyle=colors[i%3]
   const s=v.r*(1-p*.45)
   if(type==='leaf'||type==='heal'){
    ctx.beginPath();ctx.moveTo(-2*s,0);ctx.quadraticCurveTo(0,-2*s,2*s,0);ctx.quadraticCurveTo(0,2*s,-2*s,0);ctx.fill()
   }else if(type==='coins'&&n>17){
    ctx.strokeStyle='#91521e';ctx.beginPath();ctx.ellipse(0,0,4,Math.abs(4*Math.cos(8*p+v.angle)),0,0,Math.PI*2);ctx.fill();ctx.stroke()
   }else{
    ctx.beginPath();ctx.moveTo(-s,0);ctx.lineTo(0,-s*.55);ctx.lineTo((type==='ice'?4:2.4)*s,0);ctx.lineTo(0,s*.55);ctx.fill()
   }
   ctx.restore()
  })
 })
}
function trail(from,to,kind,ms=245){
 if(!from||!to||reduced())return
 const a=center(focusOf(from)),b=center(focusOf(to)),dx=b.x-a.x,dy=b.y-a.y
 const length=Math.hypot(dx,dy),bend=Math.min(46,length*.16)*(dx>0?-1:1)
 const colors=ink[kind]||ink.fire,arrow=kind==='arrow',pad=68
 paintFx(Math.min(a.x,b.x)-pad,Math.min(a.y,b.y)-pad,Math.abs(dx)+pad*2,Math.abs(dy)+pad*2,ms,(ctx,u)=>{
  ctx.translate(pad+Math.max(0,-dx),pad+Math.max(0,-dy));ctx.rotate(Math.atan2(dy,dx))
  const t=u*(.72+.28*u),curve=q=>4*bend*q*(1-q)
  ctx.lineCap='round'
  for(let j=14;j>=0;j--){
   const q=t-j*.027
   if(q<0)continue
   ctx.beginPath();ctx.moveTo(length*q,curve(q));ctx.lineTo(length*(q+.03),curve(q+.03))
   ctx.strokeStyle=colors[j>6?0:1];ctx.lineWidth=(1-j/15)*(arrow?3:8)
   ctx.globalAlpha=(1-j/15)**2;ctx.stroke()
  }
  ctx.translate(length*t,curve(t));ctx.rotate(Math.atan2(4*bend*(1-2*t),length))
  ctx.globalAlpha=1;ctx.fillStyle=colors[2];ctx.shadowColor=colors[1];ctx.shadowBlur=6
  if(arrow){
   ctx.fillRect(-38,-1,37,2)
   ctx.beginPath();ctx.moveTo(6,0);ctx.lineTo(-8,-5);ctx.lineTo(-5,0);ctx.lineTo(-8,5);ctx.fill()
   ctx.fillStyle=colors[0]
   for(const sign of [-1,1]){ctx.beginPath();ctx.moveTo(-24,0);ctx.lineTo(-32,sign*4);ctx.lineTo(-40,sign*4);ctx.lineTo(-36,0);ctx.fill()}
  }else{
   ctx.beginPath();ctx.ellipse(0,0,10,5,0,0,2*Math.PI);ctx.fill()
  }
 })
}
async function attackFx(source,target,kind){
 if(!source||!target||reduced())return
 const dest=focusOf(target),s=center(source),t=center(dest),x=t.x-s.x,y=t.y-s.y
 const len=Math.max(1,Math.hypot(x,y)),dx=x/len,dy=y/len,melee=kind==='melee'
 const arc=Math.sign(x||1),force=Math.max(12,len-Math.min(s.w,t.w)*.48)
 if(melee){
  const copy=ghost(source)
  source.style.opacity='.1'
  timed(copy,[
   pose(0,travel(0,0)),pose(.27,travel(-dx*13,-dy*13,1.14,-7*arc,11),dashEase),
   pose(.51,travel(force*dx,force*dy,1.03,4*arc,-7)),
   pose(.58,travel((force-4)*dx,(force-4)*dy,.94,2*arc)),
   pose(.87,travel(-dx*3,-dy*3,1.055,-2*arc)),pose(1,travel(0,0))
  ],388,0,true)
  sfx('swing');await wait(198)
 }else{
  timed(source,[pose(0,'none'),pose(.44,travel(-dx*5,-dy*5,.92)),pose(.64,travel(dx*4,dy*4,1.06)),pose(1,'none')],235)
  await wait(74)
  sfx(kind==='arrow'?'loose':kind==='ice'?'ice':'fire')
  const ms=Math.round(Math.min(256,126+len*.22))
  trail(source,dest,kind,ms);await wait(ms)
 }
 sfx('hit');flourish(dest,kind,melee?'cut':'hit',Math.atan2(y,x));burst(dest,kind,melee?12:9)
 impactMark(dest,kind,Math.atan2(y,x))
 if(melee&&source.classList.contains('school0'))slash(dest)
 const kick=melee?11:7
 timed(dest,[pose(0,'none'),{...pose(.2,travel(dx*kick,dy*kick,.91,4*arc)),filter:'brightness(1.7)'},pose(.62,travel(-dx*1.6,-dy*1.6,1.03,-arc)),pose(1,'none')],187)
 await wait(melee?190:135)
 source.style.opacity=''
}
function deal(n,picked=null){
 if(n<=0||reduced())return
 const pile=app.querySelector('.stock'),hand=[...app.querySelectorAll('.hand .card')].slice(-n)
 if(!pile)return
 sfx('draw')
 const s=center(pile)
 hand.forEach((el,i)=>{
  const t=center(el),delay=i*51,dx=s.x-t.x,dy=s.y-t.y
  if(picked&&i===0){
   timed(el,[
    pose(0,travel(picked.x-t.x,picked.y-t.y,picked.w/t.w),dashEase),
    pose(.32,travel((picked.x-t.x)*.88,(picked.y-t.y)*.96,picked.w/t.w*1.12,-6,-9)),
    pose(.80,travel(-1,-10,1.08,-2)),{offset:1}
   ],610)
   return
  }
  const mx=dx*.33,my=Math.min(-28,dy*.4-26)
  const back=ghost(el);back.innerHTML='';back.classList.add('reverse');if(world().back)back.classList.add('foil'+(world().back-1))
  timed(back,[
   pose(0,travel(dx,dy,s.w/t.w,-5,4),'cubic-bezier(.36,.1,.76,.58)'),
   pose(.58,travel(dx*.73,dy*.7-26,.86,13,-12),'linear'),
   pose(1,travel(mx,my,1.08,-4)+' rotateY(90deg)')
  ],193,delay,true)
  timed(el,[
   pose(0,travel(mx,my,1.08,-4)+' rotateY(-90deg)'),
   pose(.48,travel(dx*.04,-15,1.1,3)),
   pose(.79,travel(0,2,.986,0)),{offset:1}
  ],257,delay+191)
 })
}
function fan(before){
 if(reduced())return
 for(const el of app.querySelectorAll('.hand .card')){
  const index=Number(el.dataset.do.split(':')[1]),s=before[index-handFirst]
  if(!s)continue
  const t=center(el)
  timed(el,[{translate:(s.x-t.x)+'px '+(s.y-t.y)+'px',scale:String(s.w/t.w),easing:liftEase},{offset:1}],214)
 }
}
let releasePoint=null
async function sendCard(source,destination,c,origin){
 if(reduced())return
 const copy=ghost(source),s=center(source),t=center(destination)
 const x=t.x-s.x,y=t.y-s.y,ox=origin?origin.x-s.x:0,oy=origin?origin.y-s.y:0
 const dur=origin?216:c.h?340:362,sign=Math.sign(x-ox)||1
 const finalSize=c.h?Math.min(1.05,t.w/s.w):1.24
 source.style.visibility='hidden'
 copy.classList.add('played')
 timed(copy,[
  pose(0,travel(ox,oy,1,origin?.angle||0)),
  pose(.38,travel(ox+(x-ox)*.45,oy+(y-oy)*.5-(origin?6:23),1.16,-5*sign,-14),'cubic-bezier(.3,.02,.78,.62)'),
  pose(.81,travel(x,y,finalSize*1.04,1.3*sign,5)),
  pose(1,travel(x,y,c.h?finalSize*.91:1.36,0),liftEase,0)
 ],dur,0,true)
 const art=copy.querySelector('.art')
 if(c.h)timed(art,[{offset:0},{offset:.67},{offset:1,top:'22%',borderRadius:'50%'}],dur)
 const kind=({ice:'ice',fire:'fire',chain:'ice',camp:'fire',heal:'heal',call:'leaf'})[c.trait]||
  (c.family===1?'ice':c.family===8?'fire':c.family===3?'heal':'coins')
 sfx('draw');await wait(dur*.74)
 flourish(destination,kind)
 if(c.h)sfx('place')
 await wait(dur*.2)
}
function arrive(el,delay=0){
 if(!el||reduced())return
 timed(el,[pose(0,travel(0,-8,1.2,-4,14),dashEase,.14),pose(.25,travel(0,2,.935)),pose(.61,travel(0,-1,1.035)),pose(1,'none')],300,delay)
}
function slideUnit(el,from){
 if(!el||!from||reduced())return
 const to=center(el),x=from.x-to.x,y=from.y-to.y
 el.style.zIndex=6
 const a=timed(el,[pose(0,travel(x,y)),pose(.45,travel(x*.49,y*.49-8,1.08,3)),pose(.83,travel(0,1,.97)),pose(1,'none')],325)
 if(a)a.onfinish=()=>el.style.zIndex=''
}
const handPositions=()=>Array.from(app.querySelectorAll('.hand .card'),center)
function weather(kind,count){
 if(reduced())return ''
 return '<div class="weather '+kind+'">'+Array.from({length:count},(_,i)=>'<i style="left:'+((i*71)%99)+'%;animation-delay:-'+i*1.7+'s;animation-duration:'+(5+i%8)+'s"></i>').join('')+'</div>'
}
function removeFx(old,next){
 if(reduced())return
 for(const side of ['team','enemy'])old[side].forEach((u,i)=>{
  if(!u||next[side].some(v=>v?.key===u.key))return
  const el=find((side==='team'?'ally:':'enemy:')+i)
  if(!el)return
  const type=['leaf','ice','leaf','coins','leaf','leaf','ice','coins','fire'][cards[u.id].family]||'leaf'
  const copy=ghost(el)
  el.style.visibility='hidden'
  copy.classList.add('fading')
  timed(copy,[
   {...pose(0,'none'),filter:'brightness(1.25)'},
   {...pose(.36,travel(0,-5,1.06,-4),'ease-in'),filter:'sepia(.75)'},
   {...pose(1,travel(0,13,.75,10),liftEase,0),filter:'sepia(1)'}
  ],385,0,true)
  burst(copy,type,16)
 })
}
function banner(text){
 if(reduced())return
 document.querySelector('.banner')?.remove()
 const tag=document.createElement('div')
 tag.className='banner';tag.textContent=text;document.body.append(tag)
 setTimeout(()=>tag.remove(),reduced()?650:1240)
}
function shock(){
 timed(app.querySelector('.field'),[pose(0,'none'),pose(.17,travel(-3,4)),pose(.35,travel(2,-2)),pose(.58,travel(-1,1)),pose(1,'none')],224)
}
async function titan(b){
 const {heavy,lane}=intent(b),boss=find('enemy:-1')
 const el=app.querySelector('.hero')
 sfx(b.m===3?'bell':'boss')
 motion(boss,[{scale:1},{scale:1.13,filter:'brightness(1.45)'},{scale:1}],410)
 if(heavy){
  const ice=b.m===3
  const omen=b.saga&&missions[b.m].k===legend?omens[missions[b.m].r]:null
  const fx=omen?.[3]||(ice?'ice':'thorn')
  if(omen&&canDeflect(b)){banner('Приём сорван');sfx('bell');await wait(300);return}
  banner(omen?.[0]||(ice?'Лавина':b.m===1?'Гнев корней':'Шквал'))
  for(const i of [lane,lane+4]){
   const t=find('ally:'+i)
   t.classList.add(ice?'crack':'vines')
   flourish(t,fx)
   trail(boss,t,fx)
  }
  await wait(244);shock();sfx('hit')
  for(const i of [lane,lane+4]){const t=find('ally:'+i);burst(t,omen?fx:ice?'ice':'leaf');flourish(t,fx,'hit')}
  await wait(220)
 }else{
  trail(boss,el,!cold(b.m)?'thorn':'ice')
  await wait(245);burst(el,!cold(b.m)?'leaf':'ice',8);flourish(el,cold(b.m)?'ice':'thorn','hit');sfx('place')
 }
}
async function enemyTurn(b){
 sel=null;locked=true
 const frames=[],sim=clone(b)
 endTurn(sim,(action,i,j)=>frames.push({action,i,j,snapshot:clone(sim)}))
 // Commit once, before the presentation. Suspension cannot give either side a second turn.
 data.fight=sim;save()
 try{
  let prev=b
  board(b,true)
  for(const {action,i,j,snapshot} of frames){
   if(action==='boss'){
    await titan(prev)
    if(snapshot.magicTurn===snapshot.turn)banner(incantations[snapshot.plan.spell][0])
   }
   if(action==='trap'){
    const target=find('enemy:'+i)
    banner(j?'Сеть':'Шипы');burst(target,j?'ice':'fire',22);sfx(j?'ice':'hit')
    if(!j)slash(target)
    await wait(340)
   }
   if(action==='camp'){
    if(prev.camp){sfx('heal');burst(app.querySelector('.hero'),'heal')}
    if(prev.fire){sfx('fire');burst(find('enemy:-1'),'fire',16)}
    prev.enemy.forEach((v,k)=>{if(v?.poison)burst(find('enemy:'+k),'leaf',10)})
    await wait(165)
   }
   if(action==='attack'){
    const u=prev.enemy[i]
    await attackFx(find('enemy:'+i),j===-1?app.querySelector('.hero'):find('ally:'+j),cards[u.id].trait==='bow'?'arrow':'melee')
   }
   removeFx(prev,snapshot)
   if(snapshot.result){await wait(250);break}
   board(snapshot,true)
   changes(snapshot,prev);prev=snapshot
   await wait(action==='deploy'?264:action==='attack'?56:134)
  }
  if(!sim.result){
   board(sim);changes(sim,prev);deal(sim.hand.length-prev.hand.length)
   motion(app.querySelector('.supply'),[{scale:.94,filter:'brightness(1.55)'},{}],380)
   await wait(340)
  }
 }finally{
  locked=false
  if(sim.result)finish()
  else app.classList.remove('resolving')
 }
}
async function perform(b,a,i){
 const origin=releasePoint
 const prev=clone(b),positions=handPositions(),next=clone(b)
 const k=sel?.i,fromHand=sel?.kind==='hand',c=fromHand?cards[b.hand[k]]:null
 let ok=false
 if(fromHand)ok=play(next,k,i)
 else if(sel?.kind==='ally')ok=fight(next,k,i)
 else if(sel?.kind==='skill')ok=skill(next,i)
 if(!ok)return say('Эта цель недоступна.')
 locked=true;data.fight=next;save()
 app.classList.add('committed')
 try{
  const target=find(a+':'+i)
  if(fromHand){
   const source=find('hand:'+k)
   const destination=c.h?target:app.querySelector('.field')
   await sendCard(source,destination,c,origin)
   if(c.h){
    burst(target,c.family===1?'ice':'leaf',10)
    if(c.id===37||c.id===39)burst(target,'coins',18)
    if(c.id===14)burst(app.querySelector('.hero'),'heal')
    if(c.id===18||c.id===16){sfx('bell');shock()}
    if(c.id===18)for(const e of app.querySelectorAll('.foe:has(.art)'))burst(e,'ice')
   }else if(c.trait==='chain'){
    let last=destination
    for(const j of links(b,i)){
     const end=find('enemy:'+j)
     lightning(last,end);sfx('ice');impactMark(end,'ice');burst(end,'ice',8)
     last=end;await wait(165)
    }
   }else if(target)await attackFx(destination,target,c.trait)
   else{
    if(c.id===30||c.id===35||c.id===45)for(const e of app.querySelectorAll('.foe:has(.art)'))burst(e,c.id===30?'ice':c.id===35?'leaf':'coins',12)
    if(c.id===65){trail(destination,find('enemy:-1'),'fire',170);await wait(170);burst(find('enemy:-1'),'fire',17)}
    sfx(c.family===8?'fire':'heal')
    if(next.hp>b.hp||c.trait==='camp'||next.armor>b.armor){
     const hero=app.querySelector('.hero'),kind=c.trait==='camp'?'fire':'heal'
     burst(hero,kind);impactMark(hero,kind)
    }
    next.team.forEach((v,j)=>{if(v&&b.team[j]&&(b.team[j].h<v.h||b.team[j].a<v.a))burst(find('ally:'+j),'heal',7)})
   }
   positions.splice(k-handFirst,1)
  }else if(sel.kind==='skill')await attackFx(find('skill'),target,'arrow')
  else await attackFx(find('ally:'+k),target,cards[b.team[k].id].trait==='bow'?'arrow':'melee')
  removeFx(prev,next);sel=null
  if(c?.h&&grade(c)===3){
   flourish(find('ally:'+i),c.id===18?'ice':'leaf');sfx('bell')
   banner(c.name)
  }
  if(next.result){
   flourish(find('enemy:-1'),'coins');burst(find('enemy:-1'),'coins',32)
   sfx('bell');shock();await wait(500)
  }
 }finally{
  locked=false;sel=null;board()
  if(!next.result){
   changes(next,prev);fan(positions);deal(prev.deck.length-next.deck.length)
   if(next.phase!==prev.phase){
    banner(next.saga?(next.phase===3?'III · '+lastCalls[next.call][0]:'II · '+battleTitle(next)):next.m===1?'II · Ярость леса':next.m===3?'II · Белая мгла':'II · Пробуждение')
    sfx('bell');shock()
   }
  }
 }
}
let pointer=null,stopClick=0
function clearLook(){
 for(const el of app.querySelectorAll('.peek,.leanL,.leanR'))el.classList.remove('peek','leanL','leanR')
 document.querySelector('.readout')?.remove()
}
function handLook(p){
 clearLook()
 const hand=app.querySelectorAll('.hand .card')
 hand.forEach((el,j)=>el.classList.add(j===p.i-handFirst?'peek':j<p.i-handFirst?'leanL':'leanR'))
 const el=document.createElement('div')
 el.className='readout'
 const c=cards[p.id]
 el.innerHTML='<div class="peekArt">'+art(c.id)+'</div><div><strong>'+c.name+' · '+price(data.fight,c.id)+'</strong>'+c.desc+' '+(formOf(c.id,data.fight.forms)?.[1]||'')+'</div>'
 document.body.append(el)
 const r=hand[p.i-handFirst].getBoundingClientRect()
 el.style.bottom=Math.max(2,Math.min(innerHeight-el.offsetHeight-8,innerHeight-r.top+r.height*.22))+'px'
 el.style.left=Math.max(6,Math.min(innerWidth-el.offsetWidth-6,r.x+r.width/2-el.offsetWidth/2))+'px'
}
function aimLine(p,e){
 if(!p.line){
  const node=document.createElementNS('http://www.w3.org/2000/svg','svg')
  node.classList.add('aimline')
  node.innerHTML='<path fill="none" stroke="#fff1b0" stroke-dasharray="4 7" stroke-width="3" stroke-linecap="round"/><circle fill="none" stroke="#fdd480" stroke-width="3" r="13"/>'
  document.body.append(node);p.line=node
 }
 const x=e.clientX,y=e.clientY
 p.line.firstChild.setAttribute('d','M'+p.x+' '+p.y+' Q '+(p.x+x)*.5+' '+(Math.min(p.y,y)-36)+' '+x+' '+y)
 p.line.lastChild.setAttribute('cx',x);p.line.lastChild.setAttribute('cy',y)
}
function slash(el){
 if(reduced())return
 const r=center(el)
 for(let i=-1;i<=1;i++){
  const line=document.createElement('i');line.className='scratch'
  Object.assign(line.style,{left:r.x+i*8+'px',top:r.y-r.w*.35+'px',height:r.w*.75+'px'})
  document.body.append(line)
  fly(line,[{scale:'1 .1',opacity:.1},{scale:'1 1.15',opacity:1,offset:.34},{opacity:0}],335,(i+1)*32)
 }
}
function dropClear(){
 if(!pointer)return
 clearTimeout(pointer.timer)
 if(pointer.picked)pointer.picked.style.opacity=''
 pointer.copy?.remove()
 pointer.line?.remove();clearLook()
 pointer=null
 app.querySelector('.over')?.classList.remove('over')
}
function inspectTilt(e){
 const card=modal.querySelector('.full .card')
 if(!card||reduced())return
 const r=center(card),x=Math.max(-1,Math.min(1,(e.clientX-r.x)/r.w)),y=Math.max(-1,Math.min(1,(e.clientY-r.y)/r.h))
 card.style.transform='perspective(750px) rotateY('+(x*19)+'deg) rotateX('+(-y*19)+'deg)'
}
document.addEventListener('pointerdown',e=>{
 // A new physical tap must not be swallowed by the previous card's synthetic click guard.
 if(e.isPrimary)stopClick=0
 if(locked||screen!=='battle'||modal.open||!e.isPrimary||e.button!==0)return
 const btn=e.target.closest('.hand .card,.slot')
 if(!btn||data.fight.lesson&&!btn.matches('.lift,.chosen')&&!lessonCue(data.fight)[0].includes(btn.dataset.do))return
 const [kind,index]=btn.dataset.do.split(':'),i=+index,b=data.fight
 const id=kind==='hand'?b.hand[i]:(kind==='ally'?b.team:b.enemy)[i]?.id
 if(id==null)return
 pointer={kind,i,id,x:e.clientX,y:e.clientY}
 if(kind==='hand'){
  pointer.centers=handPositions().map(t=>t.x)
  pointer.initial=i-handFirst
  handLook(pointer)
 }
 pointer.timer=setTimeout(()=>{
  if(!pointer||locked||screen!=='battle')return
  dropClear();stopClick=performance.now()+500;kind==='hand'?detail(id):inspectUnit(b,kind==='ally'?'team':'enemy',i)
 },460)
})
document.addEventListener('pointermove',e=>{
 if(modal.open)return inspectTilt(e)
 const p=pointer
 if(!p||!e.isPrimary)return
 if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<9&&!p.copy)return
 clearTimeout(p.timer)
 if(p.kind==='enemy')return
 if(p.kind==='hand'&&!p.copy&&Math.abs(e.clientY-p.y)<32&&Math.abs(e.clientX-p.x)>8){
  if(data.fight.lesson)return
  const x=p.centers[p.initial]+e.clientX-p.x
  const i=handFirst+p.centers.reduce((best,c,j)=>Math.abs(x-c)<Math.abs(x-p.centers[best])?j:best,0)
  p.browse=true
  if(i!==p.i){p.i=i;p.id=data.fight.hand[i];handLook(p);sfx('button')}
  return
 }
 if(!p.copy){
  const b=data.fight
  if(p.kind==='hand'&&(price(b,b.hand[p.i])>b.mana||b.chill===p.i)){say('Не хватает энергии.');dropClear();return}
  if(p.kind==='ally'&&!targets(b.team,p.i,b.enemy).length&&!b.team.some((u,j)=>movable(b,p.i,j)))return
  clearLook()
  sel={kind:p.kind,i:p.i};board()
  const picked=find(p.kind+':'+p.i)
  p.copy=ghost(picked);p.copy.classList.add('carried');p.picked=picked;picked.style.opacity='.32'
 }
 aimLine(p,e)
 p.copy.style.left='0px';p.copy.style.top='0px'
 p.copy.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) translate(-50%,-85%) rotate('+Math.max(-10,Math.min(10,(e.clientX-p.x)*.09))+'deg)'
 app.querySelector('.over')?.classList.remove('over')
 document.elementFromPoint(e.clientX,e.clientY)?.closest('.target')?.classList.add('over')
})
document.addEventListener('pointerup',e=>{
 if(!pointer||!e.isPrimary)return
 const p=pointer
 const origin=p.copy?{...center(p.copy),angle:Math.max(-10,Math.min(10,(e.clientX-p.x)*.09))}:null
 dropClear()
 if(!p.copy){
  if(p.kind==='hand'){stopClick=performance.now()+90;act('hand:'+p.i)}
  return
 }
 stopClick=performance.now()+420
 const target=document.elementFromPoint(e.clientX,e.clientY)
 const command=target?.closest('.target')?.dataset.do
 const action=command||(find('cast')&&!find('cast').disabled&&target?.closest('.field,.hint')?'cast':'')
 if(action){
  releasePoint=origin
  try{return act(action)}finally{releasePoint=null}
 }
 sel=null;board()
})
document.addEventListener('pointercancel',dropClear)
window.addEventListener('blur',dropClear)
document.addEventListener('click',e=>{
 if(performance.now()<stopClick&&e.detail&&!modal.open){e.stopImmediatePropagation();e.preventDefault()}
},true)

function lightning(source,target){
 if(reduced())return
 const s=center(source),t=center(target)
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d')
 canvas.className='ghost';canvas.width=innerWidth;canvas.height=innerHeight;canvas.style.inset='0'
 document.body.append(canvas);ctx.beginPath();ctx.moveTo(s.x,s.y)
 for(let i=1;i<12;i++){
  const k=i/12
  ctx.lineTo(s.x+(t.x-s.x)*k+Math.random()*18-9,s.y+(t.y-s.y)*k+Math.random()*12-6)
 }
 ctx.lineTo(t.x,t.y);ctx.lineWidth=3;ctx.shadowBlur=14;ctx.shadowColor='#45afff';ctx.strokeStyle='#e2faff';ctx.stroke();ctx.stroke()
 fly(canvas,[{opacity:1},{opacity:.4},{opacity:1},{opacity:0}],320)
}
