/* Ambiente negozio, ricostruito dalle foto: controsoffitto chiaro sagomato su soffitto tortora scuro, gres effetto pietra ossidata,
   pannelli a doghe di pino miele con fughe scure, parete bosco con finestra officina, bancone a L, lampade industriali,
   surf appeso, Chesterfield con poltrone, parete bici, scarpe, abbigliamento con poster, pannello forato, scaffali a cubi, vetrina.
   Unità metri, origine = centro della pedana a terra. Pareti: dietro z=-3.5 (bancone), sinistra x=-4.5 (bici/divano), destra x=4.5 (abiti), davanti z=+3.5 (vetrina).
   Nodi: ATTACH_turntable, ATTACH_light_N (luci; 1-3 lampade sul bancone), ATTACH_display_N (bici esposte), CLOCK_hour / CLOCK_minute / CLOCK_second (lancette, ruotano su Z). */

function rnd(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
// Texture da canvas; senza alpha viene esportata in JPEG (file più piccolo)
function canvasTex(w,h,draw,alpha){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.encoding=THREE.sRGBEncoding; if(!alpha) t.format=THREE.RGBFormat; return t;
}
function textTex(w,h,bg,draw){ return canvasTex(w,h,(c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H); draw(c,W,H); }); }
// macchia morbida ellittica (gradiente radiale)
function shBlob(c,x,y,rx,ry,col,a){ c.save(); c.translate(x,y); c.scale(rx,ry); const g=c.createRadialGradient(0,0,0,0,0,1);
  g.addColorStop(0,`rgba(${col},${a})`); g.addColorStop(1,`rgba(${col},0)`); c.fillStyle=g; c.beginPath(); c.arc(0,0,1,0,7); c.fill(); c.restore(); }

/* Doghe orizzontali di pino miele con fuga scura; ripetibile in orizzontale (venature sinusoidali sul periodo).
   o.joint = probabilità di una testata per riga; o.screws = viti vicino ai bordi della texture. */
function shWood(c,w,h,o){
  const r=rnd(o.seed||7), n=o.rows, ph=h/n, gp=o.groove;
  const wrap=(f)=>[-w,0,w].forEach(f);
  const endBurn=(x,y,bh)=>wrap(dx=>{ const e=c.createLinearGradient(x+dx-40,0,x+dx+40,0); e.addColorStop(0,'rgba(60,24,4,0)'); e.addColorStop(.5,`rgba(${o.burnCol},.4)`); e.addColorStop(1,'rgba(60,24,4,0)'); c.fillStyle=e; c.fillRect(x+dx-40,y,80,bh); });
  for(let i=0;i<n;i++){
    const y=i*ph, bh=ph-gp, jx=w*(.15+r()*.7), joint=r()<(o.joint||0);
    c.fillStyle=o.pal[Math.floor(r()*o.pal.length)]; c.fillRect(0,y,w,bh);
    for(let k=0;k<7;k++){ const x=r()*w, yy=y+r()*bh, L=80+r()*260, lt=r()<.65; wrap(dx=>shBlob(c,x+dx,yy,L,bh*.5,lt?'240,178,96':'110,52,10',.12+r()*.16)); }
    for(let k=0;k<70;k++){ const dark=r()<.75, f1=1+Math.floor(r()*3), f2=2+Math.floor(r()*4), p1=r()*7, p2=r()*7, a1=1+r()*bh*.12, a2=r()*2, y0=y+2+r()*(bh-4);
      c.strokeStyle=dark?`rgba(${o.dark},${.1+r()*.3})`:`rgba(255,208,128,${.06+r()*.14})`; c.lineWidth=.6+r()*2.4; c.beginPath();
      for(let x=0;x<=w;x+=16){ const yy=Math.min(y+bh-1,Math.max(y+1,y0+a1*Math.sin(6.2832*x/w*f1+p1)+a2*Math.sin(6.2832*x/w*f2+p2))); x?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke(); }
    // striature bruciate lunghe, archi delle venature, nodi
    for(let k=0;k<o.burn;k++){ const x=r()*w, yy=y+bh*(.1+r()*.8), L=90+r()*320, T=1.5+r()*bh*.09; wrap(dx=>shBlob(c,x+dx,yy,L,T,o.burnCol,.3+r()*.4)); }
    for(let k=0;k<2;k++){ const cx=r()*w, cy=y+bh*(.4+r()*.5); c.strokeStyle=`rgba(${o.dark},.4)`; c.lineWidth=1.8;
      for(let q=0;q<4;q++){ c.beginPath(); c.ellipse(cx,cy,30+q*16,bh*(.2+q*.07),0,Math.PI,2*Math.PI); c.stroke(); } }
    if(o.knots) for(let k=0;k<(r()<.6?1:2);k++){ const kx=40+r()*(w-80), ky=y+bh*(.25+r()*.5), kr=4+r()*7;
      for(let q=3;q>=0;q--){ c.strokeStyle=`rgba(${o.dark},${.25+q*.08})`; c.lineWidth=1.4; c.beginPath(); c.ellipse(kx,ky,kr*1.8+q*7,kr+q*3,0,0,7); c.stroke(); }
      c.fillStyle='rgba(40,16,2,.9)'; c.beginPath(); c.ellipse(kx,ky,kr*1.5,kr*.8,0,0,7); c.fill(); }
    if(joint){ endBurn(jx,y,bh); c.fillStyle='rgba(24,9,0,.9)'; c.fillRect(jx-1.5,y,3,bh); }
    const e=c.createLinearGradient(0,y,0,y+bh); e.addColorStop(0,'rgba(50,20,2,.4)'); e.addColorStop(.1,'rgba(0,0,0,0)'); e.addColorStop(.88,'rgba(0,0,0,0)'); e.addColorStop(1,'rgba(50,20,2,.45)');
    c.fillStyle=e; c.fillRect(0,y,w,bh);
    c.fillStyle=o.grooveCol; c.fillRect(0,y+bh,w,gp); c.fillStyle='rgba(0,0,0,.5)'; c.fillRect(0,y+bh+gp-3,w,3);
    if(o.screws){ const xs=o.screwX||[.02,.98]; xs.forEach(t=>{ const sx=t*w+(r()-.5)*6; [.3,.7].forEach(v=>{ c.fillStyle='rgba(28,22,18,.95)'; c.beginPath(); c.arc(sx,y+bh*v,o.screwR||2.6,0,7); c.fill();
      c.fillStyle='rgba(210,196,170,.4)'; c.beginPath(); c.arc(sx-.8,y+bh*v-.8,(o.screwR||2.6)*.4,0,7); c.fill(); }); }); }
  }
}
/* Gres grande formato 60x120 effetto metallo ossidato: fondo bruno scuro, grandi nuvole ruggine e grigie, fughe sottili ben visibili. */
function shTiles(c,w,h,o){
  const r=rnd(o.seed||9), cw=w/o.nx, ch=h/o.ny;
  c.fillStyle='#3c2b22'; c.fillRect(0,0,w,h);
  const blob=(x,y,rx,ry,col,a)=>{ for(const dx of [-w,0,w]) for(const dy of [-h,0,h]) if(x+dx+rx>0&&x+dx-rx<w&&y+dy+ry>0&&y+dy-ry<h) shBlob(c,x+dx,y+dy,rx,ry,col,a); };
  const big=['112,70,42','80,74,70','96,60,38','36,26,20','124,80,50','90,84,78','30,22,18','104,66,40'];
  for(let k=0;k<56;k++) blob(r()*w,r()*h,140+r()*300,100+r()*220,big[k%big.length],.25+r()*.35);
  const mid=['112,70,42','78,72,68','36,26,20','126,84,54','94,88,82','62,44,32'];
  for(let k=0;k<600;k++) blob(r()*w,r()*h,6+r()*50,5+r()*36,mid[Math.floor(r()*mid.length)],.08+r()*.2);
  for(let i=0;i<o.nx;i++) for(let j=0;j<o.ny;j++){ c.fillStyle=`rgba(${r()<.5?'128,80,48':'60,54,50'},${.04+r()*.08})`; c.fillRect(i*cw,j*ch,cw,ch); }
  for(let k=0;k<14000;k++){ c.fillStyle=r()<.5?`rgba(26,18,12,${r()*.25})`:`rgba(176,136,100,${r()*.16})`; c.fillRect(r()*w,r()*h,1+r()*1.2,1+r()*1.2); }
  c.fillStyle='rgba(58,48,42,.95)'; for(let i=0;i<o.nx;i++) c.fillRect(i*cw-1.5,0,3,h); for(let j=0;j<o.ny;j++) c.fillRect(0,j*ch-1.5,w,3);
  c.fillStyle='rgba(120,108,96,.5)'; for(let i=0;i<o.nx;i++) c.fillRect(i*cw-.5,0,1,h); for(let j=0;j<o.ny;j++) c.fillRect(0,j*ch-.5,w,1);
  c.fillStyle='rgba(20,14,10,.35)'; for(let i=0;i<o.nx;i++) c.fillRect(i*cw+1.5,0,2,h); for(let j=0;j<o.ny;j++) c.fillRect(0,j*ch+1.5,w,2);
}
/* Pelle anticata marrone; con capitonné a rombi e bottoni se tufted */
function shLeather(c,w,h,tufted){
  const r=rnd(tufted?31:37); c.fillStyle='#5a3a24'; c.fillRect(0,0,w,h);
  for(let k=0;k<110;k++) shBlob(c,r()*w,r()*h,8+r()*40,6+r()*30,r()<.5?'138,100,72':'38,22,12',.15+r()*.28);
  for(let k=0;k<200;k++){ c.strokeStyle=`rgba(170,136,108,${r()*.2})`; c.lineWidth=.6; c.beginPath(); const x=r()*w, y=r()*h; c.moveTo(x,y); c.lineTo(x+(r()-.5)*14,y+(r()-.5)*6); c.stroke(); }
  if(!tufted) return;
  const sx=w/2, sy=h/4, pts=[]; for(let j=-1;j<=4;j++) for(let i=-1;i<=2;i++) pts.push([i*sx+(j%2?sx/2:0),j*sy]);
  for(const [x,y] of pts) shBlob(c,x+sx/2,y,sx*.42,sy*.62,'142,104,76',.38);
  c.lineWidth=3; for(const [x,y] of pts){ [[sx/2,sy],[-sx/2,sy]].forEach(([dx,dy])=>{ c.strokeStyle='rgba(30,14,5,.55)'; c.beginPath(); c.moveTo(x,y); c.lineTo(x+dx,y+dy); c.stroke(); }); }
  for(const [x,y] of pts){ shBlob(c,x,y,22,22,'25,10,3',.6); c.fillStyle='#26160c'; c.beginPath(); c.arc(x,y,5.5,0,7); c.fill(); c.fillStyle='rgba(160,124,96,.5)'; c.beginPath(); c.arc(x-1.5,y-1.5,1.8,0,7); c.fill(); }
}
/* Stampa fotografica del bosco fitto: ombre verde quasi nero, tronchi scuri coperti di muschio, chiazze di foglie illuminate, retino a puntini */
function shForest(c,w,h){
  const r=rnd(19), g0=c.createLinearGradient(0,0,0,h); g0.addColorStop(0,'#2c3d22'); g0.addColorStop(.45,'#223119'); g0.addColorStop(1,'#172112');
  c.fillStyle=g0; c.fillRect(0,0,w,h);
  const G=(a,b)=>`${a[0]+r()*(b[0]-a[0])|0},${a[1]+r()*(b[1]-a[1])|0},${a[2]+r()*(b[2]-a[2])|0}`;
  // profondità: macchie di chioma scure e verdi medie
  for(let i=0;i<60;i++) shBlob(c,r()*w,r()*h,50+r()*160,40+r()*120,r()<.55?G([14,22,12],[26,36,20]):G([52,72,36],[78,102,54]),.35+r()*.35);
  // tronchi lontani, sottili e scuri
  const trunk=(x,tw,col,a,moss)=>{ const lean=(r()-.5)*36; const X=yy=>x+lean*(1-yy/h);
    c.fillStyle=`rgba(${col},${a})`; c.beginPath(); c.moveTo(x,h); c.bezierCurveTo(x+lean*.3,h*.6,x+lean*.6,h*.3,x+lean+tw*.2,-10);
    c.lineTo(x+lean+tw*.8,-10); c.bezierCurveTo(x+tw+lean*.6,h*.3,x+tw+lean*.3,h*.6,x+tw,h); c.fill();
    c.strokeStyle=`rgba(8,12,6,${a*.6})`; c.lineWidth=Math.max(1,tw*.28); c.beginPath(); c.moveTo(x+tw*.88,h); c.bezierCurveTo(x+tw*.88+lean*.3,h*.6,x+tw*.88+lean*.6,h*.3,x+lean+tw*.75,-10); c.stroke();
    if(moss){ for(let k=0;k<tw*1.6;k++){ const yy=h*(.05+r()*.95); shBlob(c,X(yy)+r()*tw*.7,yy,3+r()*tw*.3,5+r()*22,r()<.55?G([70,96,44],[100,128,62]):G([38,54,26],[56,76,36]),.4+r()*.4); }
      for(let k=0;k<tw*.25;k++){ const yy=h*r(); c.fillStyle=`rgba(${G([118,134,96],[150,160,124])},${.25+r()*.3})`; c.fillRect(X(yy)+r()*tw*.5,yy,1+r()*3,4+r()*14); } }
    if(r()<.55){ const by=h*(.08+r()*.4), dir=r()<.5?-1:1; c.strokeStyle=`rgba(${col},${a*.85})`; c.lineWidth=tw*.22; c.beginPath(); c.moveTo(X(by)+tw/2,by); c.quadraticCurveTo(X(by)+tw/2+dir*40,by-30,X(by)+tw/2+dir*(70+r()*90),by-70-r()*80); c.stroke(); } };
  for(let i=0;i<46;i++) trunk(r()*w,4+r()*12,G([22,28,16],[40,48,30]),.75,false);
  // fogliame: grappoli di puntini, pochi in luce
  const leaves=(cx,cy,R,n,lit)=>{ for(let k=0;k<n;k++){ const a=r()*6.28, d=Math.pow(r(),.6)*R;
    c.fillStyle=`rgba(${lit&&r()<.5?G([86,116,54],[118,148,72]):G([34,50,24],[66,90,42])},${.3+r()*.45})`; c.beginPath(); c.arc(cx+Math.cos(a)*d*1.5,cy+Math.sin(a)*d,1.5+r()*4,0,7); c.fill(); } };
  for(let i=0;i<34;i++) leaves(r()*w,h*(.02+r()*.7),50+r()*50,220,r()<.45);
  for(let i=0;i<14;i++) trunk(r()*w,22+r()*46,G([40,40,26],[58,56,36]),.97,true);
  // felci e sottobosco in basso
  for(let k=0;k<1800;k++){ c.fillStyle=`rgba(${r()<.3?G([80,110,50],[110,140,66]):G([28,42,20],[58,80,36])},${.35+r()*.45})`; c.beginPath(); c.arc(r()*w,h*(.72+r()*.28),1.5+r()*4.5,0,7); c.fill(); }
  for(let i=0;i<12;i++) shBlob(c,r()*w,h*(.15+r()*.6),20+r()*60,14+r()*40,'150,176,100',.12+r()*.14);
  const vg=c.createLinearGradient(0,0,0,h); vg.addColorStop(0,'rgba(0,0,0,0)'); vg.addColorStop(.7,'rgba(6,10,4,0)'); vg.addColorStop(1,'rgba(6,10,4,.35)'); c.fillStyle=vg; c.fillRect(0,0,w,h);
  for(let y=0;y<h;y+=4) for(let x=(y/4%2)*2;x<w;x+=4){ c.fillStyle='rgba(6,10,4,.14)'; c.fillRect(x,y,2,2); }
}
// Distintivo esagonale generico (montagne, alberi, bici), senza scritte
function shBadge(c,w,h){
  c.fillStyle='#2a2826'; c.fillRect(0,0,w,h);
  const hex=(R,col,lw)=>{ c.beginPath(); for(let k=0;k<6;k++){ const a=k*Math.PI/3; c.lineTo(w/2+R*Math.cos(a),h/2-R*Math.sin(a)); } c.closePath(); if(lw){ c.lineWidth=lw; c.strokeStyle=col; c.stroke(); } else { c.fillStyle=col; c.fill(); } };
  hex(w/2,'#161616'); hex(w*.46,'#efefea',10); c.fillStyle='#efefea';
  c.beginPath(); c.moveTo(w*.18,h*.5); c.lineTo(w*.36,h*.26); c.lineTo(w*.46,h*.38); c.lineTo(w*.58,h*.2); c.lineTo(w*.82,h*.5); c.closePath(); c.fill();
  c.fillStyle='#161616'; c.beginPath(); c.moveTo(w*.53,h*.27); c.lineTo(w*.58,h*.2); c.lineTo(w*.63,h*.27); c.lineTo(w*.6,h*.3); c.lineTo(w*.56,h*.28); c.closePath(); c.fill();
  c.fillStyle='#efefea'; for(let i=0;i<9;i++){ const x=w*(.2+i*.075), th=h*(.08+((i*7)%3)*.02); c.beginPath(); c.moveTo(x-12,h*.6); c.lineTo(x,h*.6-th); c.lineTo(x+12,h*.6); c.fill(); }
  c.fillRect(w*.16,h*.6,w*.68,h*.025);
  c.strokeStyle='#efefea'; c.lineWidth=7; [[.38,.72],[.62,.72]].forEach(([x,y])=>{ c.beginPath(); c.arc(w*x,h*y,w*.075,0,7); c.stroke(); });
  c.beginPath(); c.moveTo(w*.38,h*.72); c.lineTo(w*.47,h*.63); c.lineTo(w*.58,h*.63); c.lineTo(w*.62,h*.72); c.moveTo(w*.47,h*.63); c.lineTo(w*.5,h*.72); c.lineTo(w*.58,h*.63); c.stroke();
  c.beginPath(); c.arc(w/2,h*.8,w*.22,.15*Math.PI,.85*Math.PI); c.lineWidth=9; c.stroke();
}

async function buildShop(photos){
  const g=new THREE.Group(); g.name='Negozio';
  const W=9, D=7, H=3.2, PI=Math.PI;
  const add=(m,x,y,z,p)=>{ m.position.set(x,y,z); (p||g).add(m); return m; };
  const mesh=(geo,mat,x,y,z,p)=>add(new THREE.Mesh(geo,mat),x,y,z,p);
  const box=(w,h,d,mat,x,y,z,p)=>mesh(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
  const cyl=(rt,rb,h,mat,x,y,z,seg=20,p)=>mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y,z,p);
  const grp=(x,y,z,ry,name,p)=>{ const o=new THREE.Group(); if(name) o.name=name; o.position.set(x,y,z); o.rotation.y=ry||0; (p||g).add(o); return o; };
  // colori esadecimali intesi come sRGB (come nelle foto): convertiti in lineare, altrimenti con output sRGB risultano slavati
  const matCache={};
  // luce ambiente calda incorporata: un filo di emissione col colore del materiale (il glb non porta luci emisferiche)
  const AMB=new THREE.Color(0xffeed6).convertSRGBToLinear().multiplyScalar(.12);
  const std=(name,o)=>{ const key=!o.map&&!o.emissiveMap&&name+JSON.stringify(o); if(key&&matCache[key]) return matCache[key];
    const m=new THREE.MeshStandardMaterial(Object.assign({name},o)); if(!o.map) m.color.convertSRGBToLinear(); if(!o.emissiveMap) m.emissive.convertSRGBToLinear();
    if(o.emissive===undefined && !o.transparent){ if(o.map){ m.emissiveMap=o.map; m.emissive.copy(AMB); } else m.emissive.copy(m.color).multiply(AMB); }
    if(key) matCache[key]=m; return m; };
  const uvs=(geo,su,sv,flip)=>{ const a=geo.attributes.uv; for(let i=0;i<a.count;i++) a.setXY(i,(flip?1-a.getX(i):a.getX(i))*su,a.getY(i)*sv); return geo; };
  // oggetto appoggiato a una parete: il +z locale guarda dentro la stanza, a = coordinata lungo la parete
  const WALL={ back:(a,o)=>[a,-D/2+o,0], left:(a,o)=>[-W/2+o,a,PI/2], right:(a,o)=>[W/2-o,a,-PI/2], front:(a,o)=>[a,D/2-o,PI] };
  const onWall=(side,a,y,off,name)=>{ const [x,z,ry]=WALL[side](a,off); return grp(x,y,z,ry,name); };
  const wpos=(side,a,off)=>{ const [x,z,ry]=WALL[side](a,off); return {x,z,ry}; };
  const TW=1.6; // lato della texture legno in metri (10 doghe da 16 cm)
  const panel=(side,a0,a1,y0,y1,mat,name)=>{ const w=Math.abs(a1-a0), h=y1-y0, t=.025, p=wpos(side,(a0+a1)/2,t/2);
    const m=new THREE.Mesh(uvs(new THREE.BoxGeometry(w,h,t),w/TW,h/TW),mat); m.position.set(p.x,y0+h/2,p.z); m.rotation.y=p.ry; if(name) m.name=name; g.add(m); return m; };
  const plane=(w,h,mat,x,y,z,ry,p)=>{ const m=mesh(new THREE.PlaneGeometry(w,h),mat,x,y,z,p); m.rotation.y=ry||0; return m; };

  // --- texture
  const woodPal=['#c2803a','#cc8c42','#b87632','#c6863e','#b0702c','#d0924a','#bc7a34','#c88a42'];
  const woodTex=canvasTex(1024,1024,(c,w,h)=>shWood(c,w,h,{rows:10,groove:8,joint:.3,pal:woodPal,dark:'86,36,4',burn:16,burnCol:'64,24,2',grooveCol:'#140a03',screws:true,screwX:[.03,.53],knots:true,seed:3}));
  // fronte bancone: una doga per riga su tutti i 3.5 m (texture stesa una volta sulla faccia), viti vicino alle testate
  const ctrTex=canvasTex(1024,512,(c,w,h)=>shWood(c,w,h,{rows:6,groove:5,joint:0,pal:woodPal,dark:'86,36,4',burn:12,burnCol:'64,24,2',grooveCol:'#140a03',screws:true,screwX:[.012,.988],screwR:2.2,knots:true,seed:5}));
  const topTex=canvasTex(1024,512,(c,w,h)=>shWood(c,w,h,{rows:5,groove:3,pal:woodPal,dark:'92,40,6',burn:7,burnCol:'58,22,2',grooveCol:'#2a160a',knots:true,seed:12}));
  const chocoTex=canvasTex(128,512,(c,w,h)=>{ const r=rnd(4); c.fillStyle='#3a2a20'; c.fillRect(0,0,w,h); for(let k=0;k<300;k++){ c.fillStyle=`rgba(${r()<.5?'90,66,50':'20,12,8'},${r()*.12})`; c.fillRect(r()*w,r()*h,1+r()*30,1); }
    for(let y=0;y<h;y+=h/5){ c.fillStyle='#1b130e'; c.fillRect(0,y,w,7); c.fillStyle='#9a9a98'; c.fillRect(0,y+7,w,3); c.fillStyle='rgba(255,255,255,.25)'; c.fillRect(0,y+7,w,1); } });
  const floorTex=canvasTex(1024,1024,(c,w,h)=>shTiles(c,w,h,{nx:4,ny:2,seed:11})); // 2.4 m: lastre 0.6 x 1.2
  const leatherTex=canvasTex(256,256,(c,w,h)=>shLeather(c,w,h,false));
  const tuftTex=canvasTex(256,256,(c,w,h)=>shLeather(c,w,h,true));
  const forestTex=canvasTex(1024,800,shForest);
  const pineTex=canvasTex(256,256,(c,w,h)=>{ const r=rnd(23); c.fillStyle='#c08a4e'; c.fillRect(0,0,w,h);
    for(let k=0;k<40;k++){ const x0=r()*w; c.strokeStyle=`rgba(${r()<.7?'120,70,30':'240,200,150'},${.08+r()*.18})`; c.lineWidth=.8+r()*2; c.beginPath(); for(let y=0;y<=h;y+=16){ const xx=x0+3*Math.sin(6.2832*y/h*(1+k%3)+k); y?c.lineTo(xx,y):c.moveTo(xx,y); } c.stroke(); } });
  const wallGrad=canvasTex(256,4,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,w,0); gr.addColorStop(0,'#6f645c'); gr.addColorStop(.55,'#7b7068'); gr.addColorStop(1,'#857a72'); c.fillStyle=gr; c.fillRect(0,0,w,h); });
  const badgeTex=canvasTex(512,512,shBadge);

  const M={
    plasterBack:std('intonaco_fondo',{color:0x786d66, roughness:.95}),
    plasterSide:std('intonaco_lati',{map:wallGrad, roughness:.95}),
    plasterFront:std('intonaco_ingresso',{color:0x857a72, roughness:.95}),
    slat:std('doghe_pino',{map:woodTex, roughness:.7}),
    choco:std('dogato_scuro',{map:chocoTex, roughness:.6, metalness:.1}),
    floor:std('pavimento',{map:floorTex, roughness:.5, metalness:0}),
    ceil:std('soffitto',{color:0x4a433e, roughness:.95}),
    soffit:std('controsoffitto',{color:0xe6e3dd, roughness:.9, emissive:0xe6e3dd, emissiveIntensity:.07}),
    counter:std('bancone',{map:ctrTex, roughness:.65}),
    top:std('piano_bancone',{map:topTex, roughness:.15}),
    topEdge:std('bordo_piano',{color:0x4a2a12, roughness:.2}),
    forest:std('parete_bosco',{map:forestTex, emissive:0xffffff, emissiveMap:forestTex, emissiveIntensity:.02, roughness:.85}),
    pine:std('pino_chiaro',{map:pineTex, roughness:.6}),
    black:std('nero',{color:0x161616, roughness:.55, metalness:.3}),
    white:std('bianco',{color:0xf2f2f0, roughness:.5}),
    bronze:std('bronzo_infissi',{color:0x4a3a2e, roughness:.5, metalness:.3}),
    lamp:std('lampada',{color:0x4a4c4e, roughness:.6, metalness:.15}),
    lampIn:std('lampada_interno',{color:0xf2ece2, emissive:0xffdcaa, emissiveIntensity:.45, roughness:.6, side:THREE.BackSide}),
    glow:std('luce',{color:0xfff3d6, emissive:0xfff0cc, emissiveIntensity:1.4}),
    led:std('led',{color:0xffffff, emissive:0xf4fbff, emissiveIntensity:1.6}),
    leather:std('pelle',{map:leatherTex, roughness:.65, metalness:0}),
    tufted:std('pelle_capitonne',{map:tuftTex, roughness:.65, metalness:0, side:THREE.DoubleSide}),
    glass:std('vetro',{color:0xdfeef2, roughness:.04, metalness:.4, transparent:true, opacity:.12}),
    glassShelf:std('vetro_ripiano',{color:0xbfe2dc, roughness:.05, metalness:.2, transparent:true, opacity:.4}),
    steel:std('acciaio',{color:0xb0b0b0, roughness:.3, metalness:.9}),
    blue:std('blu_cavalletto',{color:0x1f5fd6, roughness:.4, metalness:.4}),
    turn:std('pedana',{color:0x4a4a4a, roughness:.35, metalness:.4}),
    dark:std('legno_scuro',{color:0x3b2617, roughness:.6})
  };

  // --- stanza: pavimento, soffitto scuro, pareti in intonaco tortora
  const floor=mesh(uvs(new THREE.PlaneGeometry(W,D),W/2.4,D/2.4),M.floor,0,0,0); floor.rotation.x=-PI/2; floor.name='pavimento';
  const ceil=mesh(new THREE.PlaneGeometry(W,D),M.ceil,0,H,0); ceil.rotation.x=PI/2;
  plane(W,H,M.plasterBack,0,H/2,-D/2,0);
  mesh(uvs(new THREE.PlaneGeometry(D,H),1,1,true),M.plasterSide,-W/2,H/2,0).rotation.y=PI/2;
  mesh(new THREE.PlaneGeometry(D,H),M.plasterSide,W/2,H/2,0).rotation.y=-PI/2;
  plane(W,H,M.plasterFront,0,H/2,D/2,PI);
  [['back',0,W],['left',0,D],['right',0,D]].forEach(([s,a,len])=>{ const p=wpos(s,a,.008); const m=box(len,.08,.016,M.dark,p.x,.04,p.z); m.rotation.y=p.ry; });

  // --- controsoffitto chiaro a due isole (sopra il bancone e sopra la sala) su soffitto scuro, con faretti incassati
  // coordinate delle sagome (x, -z); fra le isole e lungo le pareti resta il soffitto scuro
  const shA=new THREE.Shape(); // isola sul bancone: bordo anteriore dritto a z=-0.7 (trave col surf), angoli posteriori molto curvi
  shA.moveTo(-3.62,.7); shA.lineTo(3.08,.7); shA.quadraticCurveTo(3.2,.7,3.2,.82); shA.lineTo(3.2,1.55); shA.bezierCurveTo(3.2,2.3,2.9,2.62,2.15,2.62);
  shA.lineTo(.2,2.62); shA.bezierCurveTo(-.9,2.62,-1.3,2.3,-2.2,2.3); shA.bezierCurveTo(-3.3,2.3,-3.75,2.0,-3.75,1.4); shA.lineTo(-3.75,.82); shA.quadraticCurveTo(-3.75,.7,-3.62,.7);
  const shB=new THREE.Shape(); // isola sulla sala: grande angolo curvo verso la vetrina e il divano
  shB.moveTo(-2.1,-.1); shB.lineTo(1.7,-.1); shB.bezierCurveTo(2.35,-.1,2.6,-.45,2.6,-1.0); shB.lineTo(2.6,-1.6); shB.bezierCurveTo(2.6,-2.1,2.3,-2.35,1.7,-2.35);
  shB.lineTo(-1.0,-2.35); shB.bezierCurveTo(-2.3,-2.35,-3.25,-1.95,-3.25,-1.1); shB.lineTo(-3.25,-.7); shB.bezierCurveTo(-3.25,-.25,-2.8,-.1,-2.1,-.1);
  const SOF=2.78;
  [[shA,'controsoffitto_bancone'],[shB,'controsoffitto_sala']].forEach(([sh,name])=>{ const m=mesh(new THREE.ExtrudeGeometry(sh,{depth:H-SOF-.004,bevelEnabled:false,curveSegments:24}),M.soffit,0,SOF,0); m.rotation.x=-PI/2; m.name=name; });
  const trim=std('cornice_faretto',{color:0xe9e9e6, roughness:.4, metalness:.3});
  const downlight=(x,z,y)=>{ const d=mesh(new THREE.CircleGeometry(.065,20),M.glow,x,y-.003,z); d.rotation.x=PI/2; const t=mesh(new THREE.RingGeometry(.065,.085,20),trim,x,y-.002,z); t.rotation.x=PI/2; };
  const inShape=(sh,x,z)=>{ const pts=sh.getPoints(16); let inside=false; for(let i=0,j=pts.length-1;i<pts.length;j=i++){ const a=pts[i], b=pts[j];
    if(((a.y>-z)!==(b.y>-z)) && (x < (b.x-a.x)*(-z-a.y)/(b.y-a.y)+a.x)) inside=!inside; } return inside; };
  const inSof=(x,z)=>[shA,shB].some(sh=>inShape(sh,x,z));
  for(const x of [-3.3,-2.2,-1.1,0,1.1,2.2]) for(const z of [-2.55,-1.05,.45,1.45,2.35]) if(inSof(x+.3*Math.sign(x),z)&&inSof(x,z+.3)&&inSof(x,z-.3)) downlight(x,z,SOF);
  [[-3,2.95],[-1.5,2.95],[0,2.95],[1.5,2.95],[3,2.95],[3.9,-2.6],[3.9,-1.3],[3.9,0],[3.9,1.3],[3.9,2.5],[-4.1,-.3],[-4.1,.75],[-4.1,1.8],[-4.1,2.85],[-3.1,-3.1],[-1.6,-3.1],[0,-3.1],[1.6,-3.1],[3.2,-3.1],[-2.6,-.3],[1.4,-.3],[2.8,-.3]].forEach(([x,z])=>downlight(x,z,H));
  // luci vere incluse nel modello: lame radenti sulle pareti a doghe sotto i faretti e luce del giorno dalla vetrina
  const spot=(name,col,int,x,y,z,tx,ty,tz,ang,pen,dist)=>{ const l=new THREE.SpotLight(col,int,dist,ang,pen,2); l.name=name; l.position.set(x,y,z); l.add(l.target); l.target.position.set(0,0,-1); g.add(l); l.lookAt(tx,ty,tz); return l; };
  spot('luce_parete_bici',0xffd2a0,2.6,-3.95,3.1,1.2,-4.5,.4,1.2,.82,.7,5);
  spot('luce_parete_abiti',0xffd2a0,2.6,3.95,3.1,-1.25,4.5,.4,-1.25,.8,.7,5);
  spot('luce_parete_scarpe',0xffd2a0,1.8,-4.0,3.1,-.35,-4.0,.6,-1.0,.55,.6,4);
  spot('luce_giorno_1',0xfff4e4,3.2,-2.0,2.9,5.2,-1.6,0,.8,.62,.9,9);
  spot('luce_giorno_2',0xfff4e4,3.2,2.1,2.9,5.2,1.8,0,.8,.62,.9,9);
  spot('luce_fronte_bancone',0xffd8a8,3.2,.45,2.45,.35,.45,.45,-1.92,.62,.6,6);
  spot('luce_doghe_fondo',0xffd2a0,1.6,3.7,3.1,-2.4,3.7,.4,-3.5,.8,.7,4);
  { const f=new THREE.PointLight(0xffe4c4,.35,11,1); f.name='luce_riempimento'; f.position.set(0,1.9,1.0); g.add(f); } // riempimento caldo morbido
  // --- parete di fondo: pannello dogato scuro con condizionatore e orologio, porta officina, parete bosco, finestra officina
  panel('back',-3.62,-2.38,0,3.0,M.choco,'dogato_scuro');
  box(.92,.3,.22,M.white,-3.12,2.76,-D/2+.135); box(.8,.02,.02,std('fessura',{color:0x9a9a9a}),-3.12,2.64,-D/2+.25); box(.9,.012,.14,std('alette_clima',{color:0xdedede}),-3.12,2.62,-D/2+.19);
  const packCols=[0xe8e8e8,0x2a6fd6,0xd8322a,0x1d1d1d,0xf2c200,0x4f6b3a,0xff7a1a,0x7f8c8d];
  for(let row=0;row<4;row++) for(let k=0;k<4;k++){ const x=-3.48+k*.18, y=1.05+row*.3; box(.006,.006,.12,M.steel,x,y+.08,-D/2+.08);
    box(.12,.18,.025,std('confezione',{color:packCols[(row*3+k*5)%packCols.length], roughness:.5}),x,y,-D/2+.1); }
  // porta in legno verso l'officina
  box(.86,2.08,.04,M.slat,-1.85,1.04,-D/2+.02).geometry=uvs(new THREE.BoxGeometry(.86,2.08,.04),.86/TW,2.08/TW);
  [[-2.335,1.07,.07,2.14],[-1.365,1.07,.07,2.14],[-1.85,2.17,1.04,.08]].forEach(([x,y,w,h])=>box(w,h,.07,M.pine,x,y,-D/2+.035));
  box(.025,.025,.14,M.steel,-1.48,1.02,-D/2+.08); box(.03,.12,.01,M.steel,-1.48,1.02,-D/2+.045);
  const fw=plane(4.05,SOF,M.forest,.725,SOF/2,-D/2+.01,0); fw.name='parete_bosco';
  // espositore copertoni rosso/nero accanto alla porta
  box(.2,2.0,.04,std('espositore_gomme',{color:0x1a1a1a, roughness:.5}),-1.2,1.15,-D/2+.035); box(.2,.16,.045,std('testata_rossa',{color:0xc0262a, roughness:.5}),-1.2,2.08,-D/2+.04);
  for(let k=0;k<5;k++){ const t=mesh(new THREE.TorusGeometry(.075,.022,8,20),std('copertone',{color:0x141414, roughness:.8}),-1.2,.45+k*.32,-D/2+.08); t.scale.z=.6;
    box(.06,.04,.01,std('etichetta_gomma',{color:k%2?0xc0262a:0xe8e8e8}),-1.2,.45+k*.32,-D/2+.1); }
  // finestra officina grande in cornice di pino spessa: officina luminosa e strada col verde, scritta ad arco sul vetro
  const OX=1.88, OY=1.8, OW=1.6, OH=1.1, OF=.09;
  const offIn=textTex(512,352,'#bdb8ac',(c,w,h)=>{ const r=rnd(41); const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#d8d4ca'); gr.addColorStop(.7,'#b4ada0'); gr.addColorStop(1,'#8a8276'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    // vetrata dell'officina sulla strada: cielo, alberi verdi, case
    const sk=c.createLinearGradient(0,h*.08,0,h*.62); sk.addColorStop(0,'#eaf3f6'); sk.addColorStop(1,'#cfe2e6'); c.fillStyle=sk; c.fillRect(w*.56,h*.08,w*.4,h*.54);
    c.fillStyle='#e6d8bf'; c.fillRect(w*.6,h*.3,w*.14,h*.24); c.fillStyle='#d9c6a4'; c.fillRect(w*.8,h*.26,w*.12,h*.28);
    for(let i=0;i<9;i++) shBlob(c,w*(.58+r()*.36),h*(.38+r()*.16),18+r()*26,14+r()*18,r()<.5?'88,124,62':'120,156,84',.85);
    c.fillStyle='#9d9a92'; c.fillRect(w*.56,h*.55,w*.4,h*.07); c.fillStyle='#5a5852'; c.fillRect(w*.755,h*.08,6,h*.54); c.fillRect(w*.56,h*.08,w*.4,5); c.fillRect(w*.56,h*.62,w*.4,5);
    shBlob(c,w*.76,h*.36,w*.3,h*.38,'255,250,236',.35);
    // pannello attrezzi e scaffale ricambi
    c.fillStyle='#e9e6df'; c.fillRect(w*.04,h*.1,w*.46,h*.34); c.fillStyle='#4a4a48'; for(let k=0;k<14;k++){ c.fillRect(w*(.06+k*.03),h*(.14+(k%3)*.03),3,18+(k%4)*8); }
    for(let s=0;s<2;s++){ const y=h*(.56+s*.13); c.fillStyle='#8a6a44'; c.fillRect(w*.04,y,w*.46,5); for(let k=0;k<9;k++){ c.fillStyle=['#c05a2a','#7f8a94','#d8a040','#3c6a8a','#e0ddd4'][Math.floor(r()*5)]; const bw=18+r()*20, bh=14+r()*20; c.fillRect(w*.05+k*26,y-bh,bw,bh); } }
    // bici sul cavalletto
    c.strokeStyle='#22262a'; c.lineWidth=5; [[.3,.82],[.5,.82]].forEach(([x,y])=>{ c.beginPath(); c.arc(w*x,h*y,32,0,7); c.stroke(); }); c.beginPath(); c.moveTo(w*.3,h*.82); c.lineTo(w*.38,h*.69); c.lineTo(w*.47,h*.69); c.lineTo(w*.5,h*.82); c.stroke();
    c.fillStyle='#6e6a62'; c.fillRect(0,h*.92,w,h*.08); });
  plane(OW,OH,std('officina_interno',{map:offIn, emissive:0xffffff, emissiveMap:offIn, emissiveIntensity:.7, roughness:.9}),OX,OY,-D/2+.015,0);
  const offTxt=canvasTex(1024,704,(c,w,h)=>{ c.fillStyle='rgba(205,225,235,.08)'; c.fillRect(0,0,w,h); c.fillStyle='#ffffff'; c.textAlign='center'; c.textBaseline='middle';
    c.font='bold 120px sans-serif'; const txt='OFFICINA', R=540, n=txt.length; for(let i=0;i<n;i++){ const a=-PI/2+(i-(n-1)/2)*.15; c.save(); c.translate(w/2+R*Math.cos(a),h*.98+R*Math.sin(a)); c.rotate(a+PI/2); c.fillText(txt[i],0,0); c.restore(); }
    c.font='bold 72px sans-serif'; c.fillText('SERVICE',w/2,h*.63); c.fillRect(w*.29,h*.545,w*.42,6); c.fillRect(w*.29,h*.715,w*.42,6); }, true);
  plane(OW,OH,std('vetro_officina',{map:offTxt, transparent:true, roughness:.1, metalness:.25}),OX,OY,-D/2+.06,0);
  [[OX,OY+OH/2+OF/2,OW+2*OF,OF],[OX,OY-OH/2-OF/2,OW+2*OF,OF],[OX-OW/2-OF/2,OY,OF,OH],[OX+OW/2+OF/2,OY,OF,OH]].forEach(([x,y,w,h])=>box(w,h,.1,M.pine,x,y,-D/2+.05));
  box(OW+2*OF+.04,.035,.16,M.pine,OX,OY-OH/2-OF-.017,-D/2+.08);
  // TV e porta-manubri sulla parete bosco
  const tvTex=textTex(512,288,'#0d1b2a',(c,w,h)=>{ const sk=c.createLinearGradient(0,0,0,h*.6); sk.addColorStop(0,'#4a6f9a'); sk.addColorStop(1,'#e8b27a'); c.fillStyle=sk; c.fillRect(0,0,w,h);
    [['#6f7f8f',.45],['#4f6a52',.58],['#334a36',.72]].forEach(([col,yy],k)=>{ c.fillStyle=col; c.beginPath(); c.moveTo(0,h); for(let x=0;x<=w;x+=32) c.lineTo(x,h*yy-Math.sin(x/w*6+k*2)*h*.08-Math.sin(x/w*17+k)*h*.03); c.lineTo(w,h); c.fill(); });
    c.fillStyle='#8a6a45'; c.beginPath(); c.moveTo(w*.3,h); c.bezierCurveTo(w*.45,h*.85,w*.5,h*.8,w*.62,h*.74); c.lineTo(w*.66,h*.75); c.bezierCurveTo(w*.56,h*.85,w*.55,h*.9,w*.5,h); c.fill();
    c.strokeStyle='#151515'; c.lineWidth=4; [[.55,.74],[.62,.74]].forEach(([x,y])=>{ c.beginPath(); c.arc(w*x,h*y,13,0,7); c.stroke(); }); c.fillStyle='#151515'; c.fillRect(w*.565,h*.6,10,26); c.beginPath(); c.arc(w*.58,h*.58,8,0,7); c.fill();
    c.fillStyle='rgba(255,255,255,.85)'; c.font='18px sans-serif'; c.fillText('8:44',w*.88,h*.92); });
  const tvMat=std('tv',{map:tvTex, emissive:0xffffff, emissiveMap:tvTex, emissiveIntensity:.75, roughness:.3});
  box(1.08,.64,.05,M.black,-.6,2.2,-D/2+.045); plane(1.0,.56,tvMat,-.6,2.2,-D/2+.071,0);
  [-.9,-.3].forEach(x=>box(.06,.85,.05,M.pine,x,1.55,-D/2+.04));
  for(let k=0;k<4;k++){ const bar=cyl(.012,.012,.78,M.black,-.6,1.25+k*.2,-D/2+.09,10); bar.rotation.z=PI/2; box(.7,.025,.02,std('nastro',{color:[0x2a6fd6,0x222222,0x18b0a8,0x222222][k]}),-.6,1.25+k*.2,-D/2+.105); }
  // pannello dogato a destra della finestra con caschi, scarpe e capi
  panel('back',2.78,4.5,0,2.06,M.slat,'doghe_fondo_destra');

  // --- bancone a L: fronte a doghe larghe, piano spesso lucido, zoccolo nero, ritorno verso il fondo, piano di lavoro dietro
  const CZ=-2.27, CD=.7, CH=1.02;
  const ctr=(w,d,x,z)=>{ const m=box(w,CH,d,M.counter,x,CH/2+.06,z); m.geometry=uvs(new THREE.BoxGeometry(w,CH,d),1,1); box(w-.06,.06,d-.06,M.black,x,.03,z); return m; };
  ctr(3.5,CD,.45,CZ);
  ctr(.6,.78,1.9,CZ-CD/2-.39);
  const topBox=(w,d,x,y,z)=>mesh(uvs(new THREE.BoxGeometry(w,.06,d),w/TW,d/.8),M.top,x,y,z);
  topBox(3.56,CD+.05,.45,CH+.09,CZ+.01); topBox(.66,.78,1.9,CH+.092,CZ-CD/2-.39);
  box(3.58,.066,.012,M.topEdge,.45,CH+.09,CZ+.01+(CD+.05)/2+.006); box(.012,.066,CD+.062,M.topEdge,.45-1.78-.006,CH+.09,CZ+.01);
  const TOPY=CH+.12;
  const hb=new THREE.Mesh(new THREE.CircleGeometry(.37,6),std('insegna',{map:badgeTex, roughness:.5})); hb.scale.y=1.05; hb.position.set(-.45,.55,CZ+CD/2+.006); g.add(hb);
  box(2.6,.95,.36,M.counter,.2,.475,-D/2+.18).geometry=uvs(new THREE.BoxGeometry(2.6,.95,.36),.75,.95);
  box(2.64,.04,.4,M.dark,.2,.97,-D/2+.2);
  [[-.8,0xe0601a],[-.45,0xe0601a],[.6,0xf2f2f2],[.95,0x1d1d1d]].forEach(([x,c],i)=>box(.32,.12+(i%2)*.12,.22,std('scatola',{color:c,roughness:.7}),x,1.05+(i%2)*.06,-D/2+.2));
  // oggetti sul bancone
  box(.5,.32,.03,M.black,1.05,TOPY+.27,CZ-.12); box(.06,.12,.06,M.black,1.05,TOPY+.06,CZ-.15); box(.22,.012,.16,M.black,1.05,TOPY+.006,CZ-.15);
  box(.42,.02,.14,M.black,1.05,TOPY+.01,CZ+.08);
  box(.36,.2,.24,M.pine,-1.0,TOPY+.1,CZ-.05); [0x2a6fd6,0xf2c200,0x7fbf3f,0xcc3322].forEach((c,i)=>box(.07,.14,.07,std('accessorio',{color:c,roughness:.6}),-1.13+i*.085,TOPY+.2,CZ-.05));
  box(.3,.14,.2,M.pine,-.55,TOPY+.07,CZ-.12);
  cyl(.035,.035,.2,M.black,-.25,TOPY+.1,CZ-.1,12); cyl(.04,.04,.1,M.white,.25,TOPY+.05,CZ-.05,12);
  const pos=textTex(256,320,'#f4f4f2',(c,w,h)=>{ const gr=c.createLinearGradient(0,h*.3,0,h); gr.addColorStop(0,'#9fb7c8'); gr.addColorStop(1,'#3e5a4a'); c.fillStyle=gr; c.fillRect(16,90,w-32,h-110); c.fillStyle='#2a6fd6'; c.fillRect(30,30,120,40); });
  const st=box(.32,.4,.02,std('espositore_carta',{map:pos, roughness:.6}),1.6,TOPY+.2,CZ+.05); st.rotation.y=-.3;
  const tor=cyl(.06,.06,.03,M.pine,.55,TOPY+.015,CZ+.1,16);

  // --- pedana girevole
  cyl(.95,1.0,.06,M.turn,0,.03,0,64).name='pedana_base';
  const tt=new THREE.Object3D(); tt.name='ATTACH_turntable'; tt.position.set(0,.06,0); g.add(tt);

  // --- lampade industriali a cupola sopra il bancone + nodi luce
  let li=1; const light=(x,y,z)=>{ const a=new THREE.Object3D(); a.name='ATTACH_light_'+(li++); a.position.set(x,y,z); g.add(a); };
  const dome=new THREE.LatheGeometry([[.25,0],[.249,.025],[.243,.08],[.23,.15],[.205,.22],[.165,.28],[.12,.32],[.085,.345],[.072,.37],[.072,.45]].map(([x,y])=>new THREE.Vector2(x,y)),40);
  const LB=2.05, LZ=-1.95, lampGlow=std('luce_lampada',{color:0xffe7c0, emissive:0xffd9a0, emissiveIntensity:1.6});
  const DS=1.05, DH=1.1, DT=LB+.45*DH; // cupola 0.52 m x 0.5 m
  [-.9,.3,1.6].forEach((x,i)=>{ const z=LZ;
    cyl(.07,.07,.035,M.black,x,SOF-.018,z,24); cyl(.005,.005,SOF-DT-.03,M.black,x,(SOF+DT+.03)/2,z,6);
    mesh(dome,M.lamp,x,LB,z).scale.set(DS,DH,DS); const inn=mesh(dome,M.lampIn,x,LB+.004,z); inn.scale.set(.97*DS,.98*DH,.97*DS); cyl(.085,.085,.04,M.lamp,x,DT+.015,z,24);
    const d=mesh(new THREE.CircleGeometry(.21,32),lampGlow,x,LB+.1,z); d.rotation.x=PI/2;
    light(x,LB-.1,z); spot('luce_lampada_'+(i+1),0xffc98a,2.6,x,LB+.05,z,x,0,z+.15,.8,.55,3.2); });
  [[-3.5,2.2,1.25],[-3.0,2.2,-2.3],[3.7,2.2,-1.2],[3.0,2.2,2.3],[-.2,2.2,1.5],[-1.5,2.2,2.6]].forEach(p=>light(...p));

  // --- surf bianco opaco sulla faccia della trave a z=-0.7: punta a -x, coda tonda a +x con tre pinne, inclinato ~30° dalla verticale
  const SA=.52, surfG=grp(-.6,2.84,-.7+.045+.275*Math.sin(SA),0,'Surf'); const surfIn=grp(0,0,0,0,null,surfG); surfIn.rotation.set(SA,0,0);
  const so=new THREE.Shape(); so.moveTo(-1,0); so.bezierCurveTo(-.78,.12,-.4,.265,.12,.275); so.bezierCurveTo(.58,.28,.86,.22,.955,.13); so.quadraticCurveTo(1,.08,1,0);
  so.quadraticCurveTo(1,-.08,.955,-.13); so.bezierCurveTo(.86,-.22,.58,-.28,.12,-.275); so.bezierCurveTo(-.4,-.265,-.78,-.12,-1,0);
  const surfGeo=new THREE.ExtrudeGeometry(so,{depth:.03,bevelEnabled:true,bevelThickness:.014,bevelSize:.012,bevelSegments:3,curveSegments:40});
  const surf=mesh(surfGeo,std('surf',{color:0xd8d4ca, roughness:.62}),0,0,-.015,surfIn); surf.name='surf_tavola';
  const poem=canvasTex(512,256,(c,w,h)=>{ const r=rnd(77); c.fillStyle='#1c1c1c'; for(let l=0;l<9;l++){ const lw=w*(.45+r()*.4)*(l===8?.4:1); let x=(w-lw)/2+(l===8?w*.25:0);
    while(x<(w+lw)/2+(l===8?w*.25:0)){ const ww=14+r()*40; c.fillRect(x,18+l*26,ww,10); x+=ww+9; } } }, true);
  mesh(new THREE.PlaneGeometry(.75,.36),std('surf_testo',{map:poem, transparent:true, roughness:.6}),.12,0,.031,surfIn);
  const finShape=new THREE.Shape(); finShape.moveTo(0,0); finShape.lineTo(.12,0); finShape.quadraticCurveTo(.02,.035,-.035,.115); finShape.quadraticCurveTo(-.01,.045,0,0);
  const finGeo=new THREE.ExtrudeGeometry(finShape,{depth:.008,bevelEnabled:false});
  [[.8,0],[.7,.15],[.7,-.15]].forEach(([x,y])=>{ const f=mesh(finGeo,M.black,x,y,-.028,surfIn); f.rotation.set(-PI/2,0,0); });
  const nose=mesh(new THREE.CircleGeometry(.035,4),M.black,-.72,0,.031,surfIn);
  [-.5,.4].forEach(x=>box(.03,.06,.09,M.black,x-.6,2.72,-.655));
  // --- orologio a muro (sul pannello scuro)
  const clock=new THREE.Group(); clock.name='Orologio'; clock.position.set(-2.55,2.3,-D/2+.04); g.add(clock);
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.018,12,48),M.black));
  const face=new THREE.Mesh(new THREE.CircleGeometry(.165,48),M.white); face.position.z=.005; clock.add(face);
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, t=new THREE.Mesh(new THREE.BoxGeometry(i%3?.008:.014, i%3?.02:.03, .004),M.black);
    t.position.set(Math.sin(a)*.145,Math.cos(a)*.145,.008); t.rotation.z=-a; clock.add(t); }
  const hand=(name,len,wid,mat,z)=>{ const p=new THREE.Group(); p.name=name; p.position.z=z; const m=new THREE.Mesh(new THREE.BoxGeometry(wid,len,.003),mat); m.position.y=len/2-.015; p.add(m); clock.add(p); return p; };
  hand('CLOCK_hour',.09,.012,M.black,.012); hand('CLOCK_minute',.135,.008,M.black,.015);
  hand('CLOCK_second',.14,.003,std('lancetta_rossa',{color:0xc0392b}),.018);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.01,12),M.black); pin.rotation.x=Math.PI/2; pin.position.z=.02; clock.add(pin);

  // --- torre espositiva: zoccolo nero alto con scritta, teca in vetro illuminata con LED sugli spigoli (accanto al bancone)
  const TX=-2.2, TZ=-2.7, TB=.9, TG=1.0, TC=TB+TG/2;
  const towerTex=textTex(128,256,'#141414',(c,w,h)=>{ c.fillStyle='#e8e8e6'; c.save(); c.translate(w*.5,h*.5); c.rotate(-PI/2); c.font='bold 40px sans-serif'; c.textAlign='center'; c.textBaseline='middle'; c.fillText('RIDE',0,0); c.restore();
    c.fillRect(w*.25,h*.08,w*.5,3); c.fillRect(w*.25,h*.9,w*.5,3); });
  const tb=box(.5,TB,.5,M.black,TX,TB/2,TZ); tb.material=[M.black,M.black,M.black,M.black,std('zoccolo_teca',{map:towerTex, roughness:.5}),M.black]; box(.5,.05,.5,M.black,TX,TB+TG+.025,TZ);
  box(.46,TG,.012,std('fondo_teca',{color:0x20262a, emissive:0x9fb4c0, emissiveIntensity:.25, roughness:.3}),TX,TC,TZ-.235);
  box(.48,TG,.48,M.glass,TX,TC,TZ);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(.014,TG,.014,M.led,TX+a*.243,TC,TZ+b*.243));
  const acc=[0xcc3399,0x33aa55,0xffcc00,0x2a6fd6,0xff7a1a,0xe8e8e8];
  for(let k=0;k<4;k++){ box(.46,.01,.46,M.glassShelf,TX,TB+.02+k*.25,TZ); for(let j=0;j<4;j++) box(.06,.07,.06,std('accessorio',{color:acc[(k*2+j)%acc.length],roughness:.5}),TX-.16+j*.11,TB+.06+k*.25,TZ+.03*(j%2)); }

  // --- parete scarpe: pannello di ritorno a doghe perpendicolare alla parete bici, rivolto verso l'ingresso, con distintivo tondo
  const RZ=-1.0, RX0=-W/2, RX1=-3.5;
  mesh(uvs(new THREE.BoxGeometry(RX1-RX0,2.4,.1),(RX1-RX0)/TW,2.4/TW),M.slat,(RX0+RX1)/2,1.5,RZ).name='doghe_scarpe';
  box(RX1-RX0,.3,.08,M.black,(RX0+RX1)/2,.15,RZ); box(.03,2.7,.12,M.dark,RX1+.015,1.35,RZ);
  const rb=mesh(new THREE.CircleGeometry(.15,40),std('insegna_tonda',{map:badgeTex, roughness:.5, emissive:0xffffff, emissiveMap:badgeTex, emissiveIntensity:.1}),(RX0+RX1)/2,2.47,RZ+.053);
  mesh(new THREE.TorusGeometry(.155,.012,8,40),M.black,(RX0+RX1)/2,2.47,RZ+.055);
  const shoeCols=[0xf2f2f2,0x1c1c1c,0x3a4a3a,0x6b4a2a,0x6b6b6b,0x2b3b5b,0xd9c9a0,0x8a1f1f];
  for(let row=0;row<6;row++) for(let col=0;col<5;col++){
    const x=RX0+.12+col*.19, y=.52+row*.3, c=shoeCols[(row*5+col*3)%shoeCols.length];
    const sg=grp(x,y,RZ+.14,-.85); const tilt=grp(0,0,0,0,null,sg); tilt.rotation.z=.16;
    box(.24,.012,.11,M.dark,0,0,0,tilt);
    const sm=std('scarpa',{color:c, roughness:.6});
    const shoe=grp(.02,.045,0,0,null,tilt); box(.2,.07,.095,sm,-.02,0,0,shoe); box(.1,.05,.09,sm,-.09,.05,0,shoe);
    const toe=mesh(new THREE.SphereGeometry(.055,12,8),sm,.09,-.01,0,shoe); toe.scale.set(1,.65,.88);
    box(.29,.018,.1,(row+col)%3?M.black:M.white,.01,-.04,0,shoe);
  }
  // parete bici: dogato dal ritorno scarpe al pilastro della vetrina, due binari neri, distintivo centrale
  const BZ0=RZ+.05, BZ1=3.45, BZC=(BZ0+BZ1)/2;
  panel('left',BZ0,BZ1,0,2.95,M.slat,'doghe_bici');
  [.9,1.76].forEach(y=>{ const r=box(.03,.03,BZ1-BZ0-.2,M.black,-W/2+.04,y,BZC); });
  const bb=new THREE.Mesh(new THREE.CircleGeometry(.3,6),std('insegna_parete',{map:badgeTex, roughness:.5, emissive:0xffffff, emissiveMap:badgeTex, emissiveIntensity:.12}));
  bb.scale.y=1.05; bb.position.set(-W/2+.07,1.72,BZC); bb.rotation.y=PI/2; g.add(bb);
  const BIKEZ=[BZC-.95,BZC+.95];
  for(const z of BIKEZ) for(const y of [.92,1.78]) [-.45,.45].forEach(dz=>box(.12,.03,.03,M.black,-W/2+.08,y+.06,z+dz));

  // Chesterfield a tre posti + due poltrone club, tavolino in pino con ripiano
  const SZ=1.05, sofa=grp(-W/2+.47,0,SZ,PI/2,'Chesterfield');
  const sb=(w,h,d,x,y,z,mat,su,sv)=>{ const m=new THREE.Mesh(uvs(new THREE.BoxGeometry(w,h,d),su||1,sv||1),mat||M.leather); m.position.set(x,y,z); sofa.add(m); return m; };
  sb(2.0,.3,.9,0,.25,0,M.leather,3,1);
  [-.6,0,.6].forEach(x=>sb(.585,.15,.66,x,.47,.07,M.leather,1,1));
  sb(2.0,.42,.22,0,.58,-.34,M.tufted,6,1.3);
  const roll=(r,len,x,y,z,ax,mat)=>{ const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,18),mat||M.leather); if(ax==='x') m.rotation.z=PI/2; else m.rotation.x=PI/2; m.position.set(x,y,z); sofa.add(m); return m; };
  roll(.1,2.0,0,.8,-.35,'x');
  [-1,1].forEach(s=>{ sb(.2,.42,.9,s*.99,.53,0,M.tufted,2.5,1.4); roll(.135,.92,s*1.0,.76,0,'z'); });
  [-.9,.9].forEach(x=>[-.36,.36].forEach(z=>{ const f=new THREE.Mesh(new THREE.CylinderGeometry(.03,.025,.1,10),M.dark); f.position.set(x,.05,z); sofa.add(f); }));
  const club=(x,z,ry)=>{ const a=grp(x,0,z,ry,'Poltrona'); const O=.95, L=2*PI-2*O;
    cyl(.43,.43,.3,M.leather,0,.2,0,32,a); cyl(.35,.35,.14,M.leather,0,.42,.04,32,a);
    const sh1=new THREE.Mesh(new THREE.CylinderGeometry(.44,.44,.5,40,1,true,O,L),M.tufted); sh1.position.y=.6; a.add(sh1);
    const sh2=new THREE.Mesh(new THREE.CylinderGeometry(.33,.33,.5,40,1,true,O,L),M.tufted); sh2.position.y=.6; a.add(sh2);
    const tg=grp(0,.85,0,1.5*PI-O,null,a); const tr=new THREE.Mesh(new THREE.TorusGeometry(.385,.065,10,40,L),M.leather); tr.rotation.x=PI/2; tg.add(tr);
    [-1,1].forEach(s=>cyl(.06,.06,.5,M.leather,s*.385*Math.sin(O),.6,.385*Math.cos(O),16,a));
    [[.3,.3],[-.3,.3],[.3,-.3],[-.3,-.3]].forEach(([fx,fz])=>cyl(.03,.025,.05,M.dark,fx,.025,fz,8,a)); };
  club(-3.1,-.15,PI/2-.45); club(-3.1,2.3,PI/2+.45);
  const TBX=-3.0, TBZ=SZ;
  box(.55,.04,1.0,M.pine,TBX,.43,TBZ); box(.49,.025,.94,M.pine,TBX,.13,TBZ);
  [[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([a,b])=>box(.05,.43,.05,M.pine,TBX+a*.245,.215,TBZ+b*.47));
  [0xd0d0c8,0x405060,0xb03030].forEach((c,i)=>{ const r=box(.24,.012,.3,std('rivista',{color:c}),TBX-.05+i*.04,.456+i*.012,TBZ-.2+i*.18); r.rotation.y=i*.25; });
  box(.3,.08,.22,std('scatola',{color:0xe8e4dc,roughness:.7}),TBX,.185,TBZ+.2);
  // frigo bibite basso con anta a vetro
  const FX=-3.25, FZ=-D/2+.27; // sotto le confezioni del pannello scuro, anta verso la sala
  const fridge=grp(FX,0,FZ,0,'Frigo');
  box(.5,.85,.5,std('frigo',{color:0x1b1b1b, roughness:.4, metalness:.5}),0,.425,0,fridge);
  box(.42,.66,.012,std('frigo_luce',{color:0xe8f4ff, emissive:0xdff0ff, emissiveIntensity:.5}),0,.45,.2,fridge);
  box(.44,.7,.01,M.glass,0,.45,.255,fridge); box(.02,.3,.03,M.steel,.18,.5,.27,fridge);
  const drink=[0x2a6fd6,0xc8ccd0,0xd8322a,0xf2c200,0x18b0a8];
  for(let r=0;r<3;r++){ box(.42,.008,.4,M.glassShelf,0,.2+r*.22,.02,fridge); for(let k=0;k<5;k++) cyl(.03,.03,.12,std('lattina',{color:drink[(r*2+k)%5], roughness:.3, metalness:.6}),-.16+k*.08,.27+r*.22,.12,12,fridge); }

  // --- parete destra: dogato con capi su bracci a cascata, fascia di poster sopra
  panel('right',-3.5,1.0,0,2.06,M.slat,'doghe_abbigliamento');
  const gs=new THREE.Shape(); gs.moveTo(-.2,0); gs.lineTo(-.28,-.06); gs.lineTo(-.29,-.6); gs.lineTo(-.22,-.6); gs.lineTo(-.21,-.2); gs.lineTo(-.2,-.7); gs.lineTo(.2,-.7); gs.lineTo(.21,-.2); gs.lineTo(.22,-.6); gs.lineTo(.29,-.6); gs.lineTo(.28,-.06); gs.lineTo(.2,0); gs.lineTo(.06,.02); gs.lineTo(0,-.05); gs.lineTo(-.06,.02); gs.closePath();
  const ps=new THREE.Shape(); ps.moveTo(-.19,0); ps.lineTo(.19,0); ps.lineTo(.21,-.5); ps.lineTo(.03,-.5); ps.lineTo(0,-.18); ps.lineTo(-.03,-.5); ps.lineTo(-.21,-.5); ps.closePath();
  const gGeo=new THREE.ShapeGeometry(gs), pGeo=new THREE.ShapeGeometry(ps);
  const muted=[0x2c2f26,0x464a3f,0x161616,0x54473a,0x3a434c,0x5e5546,0x4a2533,0x7d7a66,0x262d24,0xa04a24,0x2e5a6c,0x55554f];
  const gMats=muted.map(c=>std('capo',{color:c, roughness:.9, side:THREE.DoubleSide}));
  const hanger=(p,y,z)=>{ box(.42,.022,.018,M.pine,0,y,z,p); box(.004,.06,.004,M.steel,0,y+.04,z,p); };
  const garment=(p,y,z,k,pants)=>{ hanger(p,y,z); const m=new THREE.Mesh(pants?pGeo:gGeo,gMats[k%gMats.length]); m.position.set(0,y-.015,z); p.add(m); };
  const waterfall=(side,a,y,n,k0,pants)=>{ const o=onWall(side,a,y,0); box(.02,.02,.4,M.dark,0,-.02,.2,o);
    for(let i=n-1;i>=0;i--) garment(o,-.03-i*.045,.08+i*.085,k0+i,pants); };
  for(let i=0;i<6;i++) waterfall('right',-3.05+i*.62,1.9,4,i*4,false);
  for(let i=0;i<6;i++) waterfall('right',-3.05+i*.62,1.0,3,i*5+2,true);
  const posterTex=canvasTex(1024,840,(c,w,h)=>{ const r=rnd(91), q=[[0,0],[512,0],[0,256],[512,256]]; c.save(); c.scale(1,280/256);
    // 1: valle alpina verde con sentiero
    let [x,y]=q[0]; let gr=c.createLinearGradient(0,y,0,y+256); gr.addColorStop(0,'#c9d3d8'); gr.addColorStop(.35,'#8fa0a6'); gr.addColorStop(.45,'#5d7a3a'); gr.addColorStop(1,'#3e5a26'); c.fillStyle=gr; c.fillRect(x,y,512,256);
    c.fillStyle='#6e7880'; c.beginPath(); c.moveTo(x,y+120); c.lineTo(x+90,y+40); c.lineTo(x+170,y+100); c.lineTo(x+290,y+20); c.lineTo(x+420,y+95); c.lineTo(x+512,y+60); c.lineTo(x+512,y+130); c.lineTo(x,y+130); c.fill();
    c.fillStyle='#eef2f4'; c.beginPath(); c.moveTo(x+270,y+32); c.lineTo(x+290,y+20); c.lineTo(x+315,y+36); c.fill();
    c.strokeStyle='#c9c0a4'; c.lineWidth=5; c.beginPath(); c.moveTo(x+250,y+256); c.bezierCurveTo(x+200,y+200,x+320,y+180,x+260,y+140); c.stroke();
    // 2: sentiero nel bosco scuro con luce
    [x,y]=q[1]; c.fillStyle='#1f2a1c'; c.fillRect(x,y,512,256); shBlob(c,x+330,y+60,180,110,'200,210,170',.5);
    for(let i=0;i<14;i++){ c.fillStyle=`rgba(20,22,16,${.6+r()*.4})`; c.fillRect(x+r()*500,y,6+r()*18,256); }
    c.fillStyle='#5a4a32'; c.beginPath(); c.moveTo(x+180,y+256); c.lineTo(x+300,y+150); c.lineTo(x+330,y+150); c.lineTo(x+380,y+256); c.fill();
    // 3: betulle mosse
    [x,y]=q[2]; c.fillStyle='#8a8a5a'; c.fillRect(x,y,512,256); for(let i=0;i<26;i++){ c.fillStyle=`rgba(${220+r()*30|0},${215+r()*30|0},${190+r()*30|0},.85)`; const bx=x+r()*510; c.fillRect(bx,y,4+r()*10,256); c.fillStyle='rgba(30,30,20,.6)'; for(let k=0;k<6;k++) c.fillRect(bx,y+r()*256,8,3); }
    shBlob(c,x+256,y+200,300,60,'120,100,40',.5);
    // 4: bosco di pini nella nebbia
    [x,y]=q[3]; gr=c.createLinearGradient(0,y,0,y+256); gr.addColorStop(0,'#b9c0bc'); gr.addColorStop(1,'#4c5a4a'); c.fillStyle=gr; c.fillRect(x,y,512,256);
    for(let l=0;l<3;l++) for(let i=0;i<16;i++){ const px=x+r()*512, py=y+90+l*45+r()*20, s=30+l*14; c.fillStyle=['#7d8a80','#55665a','#2f3d33'][l]; c.beginPath(); c.moveTo(px,py-s*1.6); c.lineTo(px+s*.45,py+30); c.lineTo(px-s*.45,py+30); c.fill(); }
    c.fillStyle='#2f3d33'; c.fillRect(x,y+210,512,46);
    // 5: promontorio sul mare al tramonto
    [x,y]=[0,512]; gr=c.createLinearGradient(0,y,0,y+150); gr.addColorStop(0,'#e9b77e'); gr.addColorStop(1,'#f3dcb8'); c.fillStyle=gr; c.fillRect(x,y,512,256);
    c.fillStyle='#5d7f97'; c.fillRect(x,y+150,512,106); c.fillStyle='#3d4a3a'; c.beginPath(); c.moveTo(x+60,y+152); c.bezierCurveTo(x+150,y+60,x+230,y+50,x+300,y+110); c.lineTo(x+380,y+152); c.fill();
    c.fillStyle='rgba(255,240,210,.6)'; c.fillRect(x+20,y+170,470,3); c.fillRect(x+80,y+190,360,2);
    // 6: cresta rocciosa con ciclista controluce
    [x,y]=[512,512]; gr=c.createLinearGradient(0,y,0,y+256); gr.addColorStop(0,'#a9c4dc'); gr.addColorStop(1,'#e3e9ec'); c.fillStyle=gr; c.fillRect(x,y,512,256);
    c.fillStyle='#7d7468'; c.beginPath(); c.moveTo(x,y+256); c.lineTo(x,y+170); c.lineTo(x+140,y+120); c.lineTo(x+260,y+150); c.lineTo(x+380,y+90); c.lineTo(x+512,y+140); c.lineTo(x+512,y+256); c.fill();
    c.fillStyle='#4e463e'; c.beginPath(); c.moveTo(x,y+256); c.lineTo(x+200,y+190); c.lineTo(x+512,y+220); c.lineTo(x+512,y+256); c.fill();
    c.strokeStyle='#1c1a18'; c.lineWidth=4; [[355,84],[395,84]].forEach(([a,b])=>{ c.beginPath(); c.arc(x+a,y+b,14,0,7); c.stroke(); }); c.beginPath(); c.moveTo(x+355,y+84); c.lineTo(x+372,y+66); c.lineTo(x+395,y+84); c.moveTo(x+372,y+66); c.lineTo(x+376,y+44); c.stroke();
    c.restore(); });
  // fascia continua di poster con cornice scura sopra le doghe, fino quasi al soffitto
  const posterMat=std('poster',{map:posterTex, roughness:.5}), PY=2.615, PH=1.07;
  const posterRun=(side,a0,a1,n,cells)=>{ const L=a1-a0, pw=L/n, c=wpos(side,(a0+a1)/2,.012); const fb=box(L,PH+.04,.02,M.black,c.x,PY,c.z); fb.rotation.y=c.ry;
    for(let i=0;i<n;i++){ const k=cells[i], u0=(k%2)*.5, v0=1-(Math.floor(k/2)+1)/3, uw=.5*Math.min(1,(pw/PH)/1.83), geo=new THREE.PlaneGeometry(pw-.03,PH-.03), a=geo.attributes.uv;
      for(let q=0;q<a.count;q++) a.setXY(q,u0+(.5-uw)/2+a.getX(q)*uw,v0+a.getY(q)/3);
      const p=wpos(side,a0+pw*(i+.5),.024); mesh(geo,posterMat,p.x,PY,p.z).rotation.y=p.ry; } };
  posterRun('right',-3.5,1.0,4,[0,1,2,3]); posterRun('back',2.78,4.5,2,[4,5]);
  // TV vicino all'ingresso, a parete in alto sull'intonaco
  { const p=wpos('right',1.8,.03); const f=box(1.06,.64,.05,M.black,p.x,2.5,p.z); f.rotation.y=p.ry; const s=plane(1.0,.56,tvMat,W/2-.056,2.5,1.8,-PI/2); }

  // --- pannello forato bianco con caschi (davanti a destra, rivolto verso il bancone)
  const pegTex=canvasTex(240,400,(c,w,h)=>{ c.fillStyle='#f1f1ef'; c.fillRect(0,0,w,h); c.fillStyle='#4a4a4a'; for(let y=10;y<h;y+=20) for(let x=((y/20)%2?14:4);x<w;x+=20){ c.beginPath(); c.roundRect? c.roundRect(x,y,10,3,1.5):c.rect(x,y,10,3); c.fill(); } });
  const peg=grp(4.3,0,1.6,-PI/2,'PannelloForato'), PW=1.2;
  box(PW,.15,.35,M.white,0,.075,0,peg); box(PW,2.0,.03,std('pannello_forato',{map:pegTex, roughness:.6}),0,1.15,0,peg).geometry=uvs(new THREE.BoxGeometry(PW,2.0,.03),PW/1.2,1);
  [-1,1].forEach(sd=>box(.04,2.0,.06,M.white,sd*(PW/2-.02),1.15,0,peg));
  const hc=[0xe6d200,0xf2f2f2,0x1d1d1d,0x6b7a4a,0xf2f2f2,0xe6d200,0x3a3a3a,0xd8d0b8,0x1d1d1d,0xc0392b,0x2a6fd6,0xf2f2f2];
  for(let k=0;k<12;k++){ const x=-.42+(k%4)*.28, y=1.98-Math.floor(k/4)*.33; box(.01,.01,.12,M.steel,x,y,.07,peg);
    const h=mesh(new THREE.SphereGeometry(.12,18,10,0,PI*2,0,PI/2),std('casco',{color:hc[k],roughness:.35}),x,y-.06,.14,peg); h.scale.set(1,.85,1.2); h.rotation.x=-.25;
    box(.16,.02,.06,M.black,x,y-.07,.27,peg); }
  // stender bianco davanti alla metà bassa del pannello, capi di profilo
  const rail=cyl(.014,.014,PW-.1,M.white,0,1.05,.3,10,peg); rail.rotation.z=PI/2; [-1,1].forEach(sd=>box(.025,.025,.3,M.white,sd*(PW/2-.06),1.05,.15,peg));
  const brightG=[0xd8562a,0xc0392b,0x2a6fd6,0x1d1d1d,0xe6d200,0x6b7a4a,0xf2f2f2,0x3a434c,0xd8562a,0x2e5a6c];
  for(let k=0;k<9;k++){ const o=grp(-.48+k*.12,0,.3,PI/2,null,peg); const m=new THREE.Mesh(gGeo,std('capo',{color:brightG[k], roughness:.9, side:THREE.DoubleSide})); m.position.y=1.03; m.scale.set(.85,.9,1); o.add(m); box(.36,.02,.016,M.pine,0,1.05,0,o); }
  // capi e scarpe sul pannello di fondo destro
  { const o=onWall('back',3.15,1.75,0); for(let i=0;i<3;i++) garment(o,0,.06+i*.01,i+9,false); }
  { const o=onWall('back',3.95,1.75,0); garment(o,0,.06,2,false); }
  [[3.1,1.98],[3.5,1.98],[3.9,1.98]].forEach(([a,y],i)=>{ const o=onWall('back',a,y,0); box(.2,.015,.12,M.dark,0,0,.06,o); const sm=std('scarpa',{color:shoeCols[i*2]}); box(.09,.06,.24,sm,0,.04,.07,o).rotation.y=PI/2; });

  // --- scaffali a cubi in pino massello con caschi integrali e borse
  const fullFace=(p,x,y,z,col,ry)=>{ const h=grp(x,y,z,ry||0,null,p), m=std('casco',{color:col,roughness:.35});
    const s=mesh(new THREE.SphereGeometry(.13,18,12),m,0,.14,0,h); s.scale.set(1,.95,1.15);
    const ch=mesh(new THREE.TorusGeometry(.11,.035,8,16,PI),m,0,.07,.04,h); ch.rotation.set(PI/2,0,0); ch.position.set(0,.06,.03);
    box(.17,.07,.04,M.black,0,.15,.14,h); };
  const cubeShelf=(x,z,ry,cols,rows,cell,name,fill)=>{ const s=grp(x,0,z,ry,name), t=.04, Wd=cols*cell+(cols+1)*t, Ht=rows*cell+(rows+1)*t, Dp=.4;
    for(let i=0;i<=cols;i++) box(t,Ht,Dp,M.pine,-Wd/2+t/2+i*(cell+t),Ht/2,0,s);
    for(let j=0;j<=rows;j++) box(Wd,t,Dp,M.pine,0,t/2+j*(cell+t),0,s);
    box(Wd,Ht,.012,M.pine,0,Ht/2,-Dp/2+.006,s);
    for(let i=0;i<cols;i++) for(let j=0;j<rows;j++) fill(s,-Wd/2+t+cell/2+i*(cell+t),t+j*(cell+t),i,j);
    return {s,Ht}; };
  const ffc=[0x1d1d1d,0xe8e4dc,0x9aa57a,0xf2f2f2,0x2f7d7a,0xc0392b,0x3a3a3a,0xd8d0b8];
  const bagc=[0x1f7f86,0xc0392b,0x1f6f7a,0x3a3a3a];
  const R1=cubeShelf(3.3,2.6,-PI/2,2,5,.42,'ScaffaleCubi_destra',(s,x,y,i,j)=>{ if(j<4) fullFace(s,x,y,.02,ffc[(i+j*2)%ffc.length]); else box(.3,.2,.28,std('borsa',{color:bagc[i],roughness:.8}),x,y+.1,0,s); });
  box(.34,.26,.3,std('borsa',{color:bagc[2],roughness:.8}),-.24,R1.Ht+.13,0,R1.s); box(.3,.22,.26,std('borsa',{color:bagc[1],roughness:.8}),.22,R1.Ht+.11,0,R1.s);

  // --- vetrina: telai bronzo, porta a vetro con maniglione, vetrata fissa, pilastro, seconda vetrata; vista esterna morbida
  const dayTex=canvasTex(512,512,(c,w,h)=>{ const r=rnd(5); const sky=c.createLinearGradient(0,0,0,h*.5); sky.addColorStop(0,'#86b2d8'); sky.addColorStop(1,'#dce7ee'); c.fillStyle=sky; c.fillRect(0,0,w,h);
    c.filter='blur(3px)';
    for(let i=0;i<8;i++){ const bx=i*68-20+r()*20, bw=60+r()*50, top=h*(.2+r()*.16); c.fillStyle=['#d9c4a2','#cfb48e','#e2d3b8','#c7a984'][i%4]; c.fillRect(bx,top,bw,h*.7-top);
      c.fillStyle='rgba(80,66,52,.5)'; for(let yy=top+14;yy<h*.64;yy+=30) for(let xx=bx+8;xx<bx+bw-12;xx+=22) c.fillRect(xx,yy,11,15);
      c.fillStyle='#a0583a'; c.fillRect(bx-4,top-6,bw+8,8); }
    for(let i=0;i<6;i++){ c.fillStyle='rgba(70,96,58,.85)'; c.beginPath(); c.arc(r()*w,h*(.56+r()*.08),20+r()*26,0,7); c.fill(); }
    c.fillStyle='#d8d2c6'; c.fillRect(0,h*.7,w,h*.06); c.fillStyle='#8f8c86'; c.fillRect(0,h*.76,w,h*.24); c.filter='none'; });
  const day=std('vetrina_giorno',{color:0x9a9a9a, map:dayTex, emissive:0xffffff, emissiveMap:dayTex, emissiveIntensity:.85, roughness:.2});
  const GY0=.08, GY1=2.92, GH=GY1-GY0, GC=(GY0+GY1)/2;
  const pane=(x0,x1)=>{ const geo=new THREE.PlaneGeometry(x1-x0,GH), a=geo.attributes.uv; for(let k=0;k<a.count;k++) a.setX(k,(4.3-((x0+x1)/2-(a.getX(k)-.5)*(x1-x0)))/4.3);
    const m=mesh(geo,day,(x0+x1)/2,GC,D/2-.01); m.rotation.y=PI; const gl=plane(x1-x0,GH,M.glass,(x0+x1)/2,GC,D/2-.03,PI); };
  // vetrata quasi a tutta larghezza: campata sinistra (fisso + porta), pilastro, campata destra con montante
  const DX0=-1.42, PL0=-.33, PL1=-.03, DX1=PL0-.02;
  pane(-4.2,DX0); pane(DX0,DX1); pane(PL1,4.2);
  const fr=(w,h,x,y,z)=>box(w,h,.07,M.bronze,x,y,z||D/2-.04);
  [-4.18,DX0,PL0-.01,PL1+.01,2.12,4.18].forEach(x=>fr(.05,GH+.1,x,GC));
  [[-4.2,PL0],[PL1,4.2]].forEach(([a,b])=>{ fr(b-a,.08,(a+b)/2,GY1+.02); fr(b-a,.08,(a+b)/2,GY0-.02); });
  [DX0+.05,DX1-.03].forEach(x=>fr(.05,GH,x,GC,D/2-.06)); fr(DX1-DX0,.06,(DX0+DX1)/2,GY1-.05,D/2-.06); fr(DX1-DX0,.1,(DX0+DX1)/2,GY0+.06,D/2-.06);
  cyl(.015,.015,1.4,M.steel,DX0+.16,1.2,D/2-.13,12); [.62,1.78].forEach(y=>{ const s=cyl(.008,.008,.07,M.steel,DX0+.16,y,D/2-.095,8); s.rotation.x=PI/2; });
  box(PL1-PL0,H,.14,M.bronze,(PL0+PL1)/2,H/2,D/2-.07).name='pilastro_vetrina';
  const mat=box(1.1,.012,.7,std('zerbino',{color:0x3a3330,roughness:.95}),(DX0+DX1)/2,.006,D/2-.45);
  // scaffale stretto in metallo nero con caschi sul pilastro accanto alla parete bici
  { const hx=-4.33, hz=3.2; [-1,1].forEach(sd=>[-1,1].forEach(sz=>box(.02,2.1,.02,std('metallo_grigio',{color:0x3a3c3e, roughness:.5, metalness:.4}),hx+sd*.11,1.05,hz+sz*.11)));
    for(let k=0;k<5;k++){ const y=.35+k*.42; box(.24,.015,.24,std('metallo_grigio',{color:0x3a3c3e, roughness:.5, metalness:.4}),hx,y,hz); const h=mesh(new THREE.SphereGeometry(.11,18,10,0,PI*2,0,PI/2),std('casco',{color:[0x1d1d1d,0xf2f2f2,0x6b7a4a,0xc0392b,0x3a3a3a][k],roughness:.35}),hx,y+.01,hz); h.scale.set(1,.9,1.15); } }

  // --- quadri con le foto del negozio
  const PLACES=[{side:'right',a:2.85,y:1.55,h:.7},{side:'front',a:-.18,y:1.75,h:.36,off:.155},{side:'front',a:-.18,y:1.3,h:.22,off:.155}];
  for(let i=0;i<Math.min(photos.length,PLACES.length);i++){
    const img=new Image(); img.src=photos[i]; await img.decode();
    const tex=new THREE.Texture(img); tex.needsUpdate=true; tex.encoding=THREE.sRGBEncoding; tex.format=THREE.RGBFormat;
    const P=PLACES[i], w=P.h*img.width/img.height;
    const fr=onWall(P.side,P.a,P.y,P.off||.03,'Quadro_'+(i+1));
    fr.add(new THREE.Mesh(new THREE.BoxGeometry(w+.07,P.h+.07,.025),M.black));
    const pass=new THREE.Mesh(new THREE.PlaneGeometry(w+.03,P.h+.03),M.white); pass.position.z=.0135; fr.add(pass);
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(w,P.h),std('foto_'+(i+1),{map:tex, roughness:.4})); pic.position.z=.014; fr.add(pic);
  }

  // --- bici esposte: quattro sulla parete bici (2 file da 2) e una sul cavalletto da officina
  const disp=(i,x,y,z,ry)=>{ const a=new THREE.Object3D(); a.name='ATTACH_display_'+i; a.position.set(x,y,z); a.rotation.set(0,ry,0); g.add(a); };
  disp(1,-W/2+.3,1.78,BIKEZ[0],PI/2);
  disp(2,-W/2+.3,1.78,BIKEZ[1],PI/2);
  disp(3,2.0,.22,2.7,-.35);
  disp(4,-W/2+.3,.92,BIKEZ[0],PI/2);
  disp(5,-W/2+.3,.92,BIKEZ[1],PI/2);
  cyl(.018,.018,1.15,M.blue,2.0,.58,2.7,10);
  [0,2.1,4.2].forEach(a=>{ const l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.6,8),M.blue); l.position.set(2.0+Math.cos(a)*.22,.08,2.7+Math.sin(a)*.22); l.rotation.set(Math.sin(a)*1.3,0,-Math.cos(a)*1.3); g.add(l); });
  box(.1,.08,.08,M.black,2.0,1.15,2.7);
  return g;
}
async function exportShop(photos){ return [{path:'ambiente/negozio/3d/modello.glb', b64: await toGLB(await buildShop(photos||[]))}]; }
