/* Genera i modelli 3D procedurali.
   Uso: node tools/run.js models            -> tutti i componenti + negozio
        node tools/run.js models negozio    -> solo il negozio
        node tools/run.js models bassotto   -> solo il bassotto (dallo STL in models/ambiente/bassotto/sorgente/)
   Le foto per i quadri del negozio sono in tools/foto/*.jpg */
const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
(async()=>{
  const out=process.argv[2], solo=process.argv[3];
  const fotoDir=path.join(__dirname,'foto');
  const photos=fs.existsSync(fotoDir) ? fs.readdirSync(fotoDir).filter(f=>/\.jpe?g$/i.test(f)).sort().map(f=>'data:image/jpeg;base64,'+fs.readFileSync(path.join(fotoDir,f)).toString('base64')) : [];
  const stlPath=path.join(out,'ambiente/bassotto/sorgente/bassotto.stl');
  const stl=fs.existsSync(stlPath)? fs.readFileSync(stlPath).toString('base64') : null;
  const b=await chromium.launch(); const p=await b.newPage();
  p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+path.resolve(__dirname,'gen.html'));
  const files=await p.evaluate(async([solo,photos,stl])=>{ const a = (solo==='negozio'||solo==='bassotto') ? [] : await exportAll(); const shop = solo==='bassotto' ? [] : await exportShop(photos); return a.concat(shop).concat(solo==='bassotto' ? await exportDog(stl) : []); },[solo,photos,stl]);
  let n=0;
  for(const f of files){ const fp=path.join(out,f.path); fs.mkdirSync(path.dirname(fp),{recursive:true});
    if(f.onlyIfMissing && fs.existsSync(fp)) continue;
    fs.writeFileSync(fp, f.b64!==undefined ? Buffer.from(f.b64,'base64') : f.text); n++; }
  console.log('file scritti:', n); await b.close();
})();
