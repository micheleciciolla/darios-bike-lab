/* Rende i modelli 3D accanto alla foto del prodotto, per confrontarli.
   Uso: node tools/render.js <cartella_uscita> sellini/fabric-scoop telai/cervelo-r5 ...   (senza prodotti: tutti i marchi)
   Per ogni prodotto scrive <uscita>/<cartella>__<modello>.png = foto | vista come la foto | vista 3/4. */
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path'); const { execFileSync }=require('child_process');
(async()=>{
  const outDir=path.resolve(process.argv[2]||'render'); fs.mkdirSync(outDir,{recursive:true});
  const M=path.resolve(__dirname,'..','models');
  let keys=process.argv.slice(3);
  if(!keys.length) for(const f of ['telai','manubri','pedali','ruote','sellini']) for(const m of fs.readdirSync(path.join(M,f)).sort())
    if(!m.startsWith('base-')) keys.push(f+'/'+m);
  const exe=['/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
  const b=await chromium.launch(Object.assign(exe?{executablePath:exe}:{}, {args:['--allow-file-access-from-files','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']}));
  const p=await b.newPage(); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+path.resolve(__dirname,'render.html'));
  for(const k of keys){
    const [folder]=k.split('/'); const glb=path.join(M,k,'3d', folder==='telai'?'corsa.glb':'modello.glb');
    if(!fs.existsSync(glb)){ console.log('manca', glb); continue; }
    const shots=await p.evaluate(([u,f])=>shot(u,f),['file://'+glb, folder]);
    const base=path.join(outDir,k.replace('/','__'));
    shots.forEach((d,i)=>fs.writeFileSync(base+(i?'-34':'-vista')+'.png', Buffer.from(d.split(',')[1],'base64')));
    const foto=path.join(M,k,'foto','foto-1.png');
    execFileSync('python3',['-I',path.join(__dirname,'confronta.py'), foto, base+'-vista.png', base+'-34.png', base+'.png', k]);
    console.log('ok', base+'.png');
  }
  await b.close();
})();
