/* Genera i modelli 3D procedurali.
   Uso: node tools/run.js models                     -> tutti i componenti + negozio
        node tools/run.js models negozio             -> solo il negozio
        node tools/run.js models bassotto            -> solo il bassotto (dallo STL in models/ambiente/bassotto/sorgente/)
        node tools/run.js models sellini/fabric-scoop -> un solo prodotto
   I modelli su misura stanno in tools/custom/<cartella>/<modello>.js (vedi tools/custom/LEGGIMI.md).
   Le foto per i quadri del negozio sono in tools/foto/*.jpg */
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
(async()=>{
  const out=process.argv[2], solo=process.argv[3];
  const one = solo && solo.includes('/') ? solo : null;
  const fotoDir=path.join(__dirname,'foto');
  const photos=one ? [] : fs.existsSync(fotoDir) ? fs.readdirSync(fotoDir).filter(f=>/\.jpe?g$/i.test(f)).sort().map(f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(fotoDir,f)).toString('base64')) : [];
  const stlPath=path.join(out,'ambiente/bassotto/sorgente/bassotto.stl');
  const stl=fs.existsSync(stlPath)? fs.readFileSync(stlPath).toString('base64') : null;
  const exe=['/usr/bin/google-chrome','/usr/bin/chromium'].find(f=>fs.existsSync(f));
  const b=await chromium.launch(exe? {executablePath:exe} : {}); const p=await b.newPage();
  let failed=false; p.on('pageerror',e=>{ failed=true; console.log('ERR',e.message); });
  await p.goto('file://'+path.resolve(__dirname,'gen.html'));
  // modelli su misura
  const cdir=path.join(__dirname,'custom');
  if(fs.existsSync(cdir)) for(const d of fs.readdirSync(cdir)) { const dd=path.join(cdir,d); if(!fs.statSync(dd).isDirectory()) continue;
    for(const f of fs.readdirSync(dd).filter(f=>f.endsWith('.js'))){ if(one && one!==d+'/'+f.slice(0,-3)) continue; await p.addScriptTag({path:path.join(dd,f)}); } }
  if(failed){ await b.close(); process.exit(1); }
  const files=await p.evaluate(async([solo,one,photos,stl])=>{
    if(one) return await exportAll(one);
    const a = (solo==='negozio'||solo==='bassotto') ? [] : await exportAll(); const shop = solo==='bassotto' ? [] : await exportShop(photos);
    return a.concat(shop).concat(solo==='bassotto' ? await exportDog(stl) : []); },[solo,one,photos,stl]);
  if(one && !files.length){ console.log('ERR prodotto non trovato:', one); await b.close(); process.exit(1); }
  let n=0;
  for(const f of files){ const fp=path.join(out,f.path); fs.mkdirSync(path.dirname(fp),{recursive:true});
    if(f.onlyIfMissing && fs.existsSync(fp)) continue;
    fs.writeFileSync(fp, f.b64!==undefined ? Buffer.from(f.b64,'base64') : f.text); n++; }
  console.log('file scritti:', n); await b.close(); if(failed) process.exit(1);
})();
