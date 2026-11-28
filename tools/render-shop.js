/* Rende la stanza del negozio da quattro punti di vista simili alle foto del negozio vero e li affianca alle foto.
   Uso: node tools/render-shop.js <cartella_uscita> <cartella_foto>   (foto-01, -02, -05, -03 .jpg)
   Scrive <uscita>/negozio.png: a sinistra la foto, a destra il render, una riga per vista. */
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path'); const { execFileSync }=require('child_process');
const CAMS = [ // [posizione, punto guardato, fov] ~ foto 01 (bancone e parete bosco), 02 (bancone da sinistra), 05 (angolo divano), 03 (verso l'ingresso)
  { foto:'foto-01.jpg', cam:[[-1.2,1.55,3.1],[.9,1.25,-3.5],70] },
  { foto:'foto-02.jpg', cam:[[-3.6,1.7,2.4],[2.6,1.3,-3.1],70] },
  { foto:'foto-05.jpg', cam:[[2.6,1.6,.6],[-4.5,1.35,1.6],70] },
  { foto:'foto-03.jpg', cam:[[-2.6,1.7,-2.4],[2.8,1.3,3.5],70] } ];
(async()=>{
  const outDir=path.resolve(process.argv[2]||'render'), fotoDir=path.resolve(process.argv[3]); fs.mkdirSync(outDir,{recursive:true});
  const glb=path.resolve(__dirname,'..','models','ambiente','negozio','3d','modello.glb');
  const exe=['/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
  const b=await chromium.launch(Object.assign(exe?{executablePath:exe}:{}, {args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}));
  const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+path.resolve(__dirname,'render.html'));
  const shots=await p.evaluate(([u,c])=>shotRoom(u,c),['file://'+glb, CAMS.map(c=>c.cam)]);
  const args=[]; shots.forEach((d,i)=>{ const f=path.join(outDir,`stanza-${i+1}.png`); fs.writeFileSync(f,Buffer.from(d.split(',')[1],'base64')); args.push(path.join(fotoDir,CAMS[i].foto), f); });
  execFileSync('python3',['-I','-c',`
import sys
from PIL import Image
a=sys.argv[1:-1]; out=sys.argv[-1]; rows=[]
for i in range(0,len(a),2):
    f=Image.open(a[i]).convert('RGB'); r=Image.open(a[i+1]).convert('RGB'); f=f.resize((720,int(720*f.height/f.width))); r=r.resize((720,480)); f=f.crop((0,0,720,480))
    row=Image.new('RGB',(1450,480),'white'); row.paste(f,(0,0)); row.paste(r,(730,0)); rows.append(row)
o=Image.new('RGB',(1450,490*len(rows)),'white')
for i,row in enumerate(rows): o.paste(row,(0,i*490))
o.save(out)`, ...args, path.join(outDir,'negozio.png')]);
  console.log('ok', path.join(outDir,'negozio.png')); await b.close();
})();
