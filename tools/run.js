const { chromium } = require('playwright'); const fs=require('fs'); const path=require('path');
(async()=>{
  const out=process.argv[2]; const b=await chromium.launch(); const p=await b.newPage();
  p.on('console',m=>console.log('PAGE',m.text())); p.on('pageerror',e=>console.log('ERR',e.message));
  await p.goto('file://'+path.resolve(__dirname,'gen.html'));
  const r=await p.evaluate(async()=>{ const a=await exportAll(); a.files=a.files.concat(await exportShop()); a.catalog.shop='ambiente/negozio.glb'; return a; });
  for(const f of r.files){ const fp=path.join(out,f.path); fs.mkdirSync(path.dirname(fp),{recursive:true}); fs.writeFileSync(fp,Buffer.from(f.b64,'base64')); }
  fs.writeFileSync(path.join(out,'catalogo.json'), JSON.stringify(r.catalog,null,2));
  console.log('files',r.files.length); await b.close();
})();
