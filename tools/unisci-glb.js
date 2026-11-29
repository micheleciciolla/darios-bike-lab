/* Unisce i pezzi dei .glb già generati (vedi tools/unisci.js).
   Uso: node tools/unisci-glb.js [file.glb ...]   (senza argomenti: tutti i .glb in models/) */
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
const all = d => fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>{ const p=path.join(d,e.name); return e.isDirectory()? all(p) : p.endsWith('.glb')? [p] : []; });
(async()=>{
  const files = process.argv.length>2 ? process.argv.slice(2) : all(path.join(__dirname,'..','models'));
  const exe=['/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
  const b=await chromium.launch(exe? {executablePath:exe} : {}); const p=await b.newPage();
  p.on('console',m=>{ if(m.type()==='warning'||m.type()==='error') console.log('  ',m.text()); });
  await p.goto('file://'+path.resolve(__dirname,'unisci.html'));
  let tot0=0, tot1=0;
  for(const f of files){
    const r = await p.evaluate(b64=>unisciGLB(b64), fs.readFileSync(f).toString('base64'));
    const out = Buffer.from(r.b64,'base64'), was = fs.statSync(f).size;
    fs.writeFileSync(f, out); tot0+=r.before; tot1+=r.after;
    console.log(path.relative(process.cwd(),f), `mesh ${r.before} -> ${r.after}`, `${(was/1024|0)} -> ${(out.length/1024|0)} KB`);
  }
  console.log('totale mesh', tot0, '->', tot1); await b.close();
})();
