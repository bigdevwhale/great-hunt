// Encode opaque paintings at build time without resizing the original textures.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process')
const read=file=>fs.readFileSync(file,'utf8')
const compact=cp.spawnSync('ffmpeg',['-version'],{windowsHide:true}).status===0
const out=path.resolve('android/build/web')
fs.mkdirSync(path.join(out,'art','myth'),{recursive:true})
fs.mkdirSync(path.join(out,'art','voyage'),{recursive:true})
fs.mkdirSync(path.join(out,'art','cast'),{recursive:true});fs.mkdirSync(path.join(out,'art','kit'),{recursive:true});fs.mkdirSync(path.join(out,'art','reels'),{recursive:true});fs.mkdirSync(path.join(out,'art','fields'),{recursive:true})
const files=new Map()
function asset(src){
 if(!files.has(src)){
  const file=compact&&!src.startsWith('art/cast/')&&!src.startsWith('art/kit/')&&!['art/icons.png','art/mounts.png','art/meter.png','art/myth/legends.png','art/myth/dawn.png','art/myth/desk.png','art/myth/seafarers.png','art/myth/gesture.png','art/myth/furnishings.png'].includes(src)?src.replace(/\.png$/,'.jpg'):src
  const to=path.join(out,file)
  if(src===file)fs.copyFileSync(src,to)
  else if(!fs.existsSync(to)||fs.statSync(src).mtimeMs>fs.statSync(to).mtimeMs){
   cp.execFileSync('ffmpeg',['-v','error','-y','-i',src,'-frames:v','1','-pix_fmt','yuvj444p','-q:v','2',to],{windowsHide:true})
  }
  files.set(src,file)
 }
 return files.get(src)
}
const css=read('hunt.css').replace(/url\((art\/[^)]+)\)/g,(_,src)=>'url('+asset(src)+')')
fs.writeFileSync(path.join(out,'hunt.css'),css)
// Decode each sheet once. The CSS gets short object URLs even for very large PNGs.
const assets=Object.fromEntries(Array.from(files.values(),file=>[
 file, fs.readFileSync(path.join(out,file)).toString('base64')
]))
function standaloneStyle(css,assets){
 const urls=new Map()
 const style=document.createElement('style')
 style.textContent=css.replace(/url\((art\/[^)]+)\)/g,(_,file)=>{
  if(!urls.has(file)){
   const type=file.endsWith('.ttf')?'font/ttf':file.endsWith('.jpg')?'image/jpeg':'image/png'
   const raw=atob(assets[file]),bytes=new Uint8Array(raw.length)
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i)
   urls.set(file,URL.createObjectURL(new Blob([bytes],{type})))
  }
  return 'url('+urls.get(file)+')'
 })
 document.head.append(style)
 document.currentScript.remove()
}
const licenses=['kurale','alegreya','ptsans'].map(name=>read('art/OFL-'+name+'.txt')).join('\n')
const inline='<script type="text/plain" id="font-licenses">'+licenses+'</script><script>('+standaloneStyle+')('+JSON.stringify(css)+','+JSON.stringify(assets)+')</script>'
const html=read('index.html').replace('<link rel="stylesheet" href="hunt.css">',()=>inline).replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>'+read(src)+'</script>')
fs.writeFileSync('Great-Hunt.html',html)
fs.writeFileSync(path.join(out,'list.txt'),Array.from(files.values()).join('\n'))
console.log(files.size,'assets, standalone HTML',Math.round(html.length/1048576),'MB')
