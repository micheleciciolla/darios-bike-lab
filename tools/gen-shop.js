/* Ambiente negozio, ricostruito dalle foto: doghe di pino bruciato, parquet scuro, bancone a doghe,
   parete "bosco" con finestra officina, lampade industriali, faretti, surf appeso, Chesterfield,
   espositore scarpe, stender abbigliamento, zaini, caschi, vetrina, TV, condizionatore, orologio, quadri.
   Unità metri, origine = centro della pedana a terra.
   Nodi: ATTACH_turntable, ATTACH_light_N (luci), ATTACH_display_N (bici esposte), CLOCK_hour / CLOCK_minute / CLOCK_second (lancette, ruotano su Z). */

function canvasTex(w,h,draw,rep){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); t.encoding=THREE.sRGBEncoding; return t;
}
function rnd(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
function planks(ctx,w,h,o){
  const r=rnd(o.seed||7), n=o.rows, ph=h/n;
  for(let i=0;i<n;i++){
    const y=i*ph; ctx.fillStyle=o.colors[Math.floor(r()*o.colors.length)]; ctx.fillRect(0,y,w,ph);
    for(let k=0;k<55;k++){ ctx.strokeStyle=`rgba(${o.grain},${0.05+r()*0.12})`; ctx.lineWidth=.6+r()*2.2; ctx.beginPath();
      let yy=y+r()*ph; ctx.moveTo(0,yy); for(let x=0;x<=w;x+=w/12){ yy+=(r()-.5)*3; ctx.lineTo(x,Math.min(y+ph-2,Math.max(y+1,yy))); } ctx.stroke(); }
    for(let k=0;k<(o.knots||0);k++){ const kx=r()*w, ky=y+ph*(.3+r()*.4), kr=3+r()*7;
      const g=ctx.createRadialGradient(kx,ky,0,kx,ky,kr*2.2); g.addColorStop(0,'rgba(25,10,2,.85)'); g.addColorStop(.4,'rgba(60,30,10,.4)'); g.addColorStop(1,'rgba(0,0,0,0)');
      ctx.fillStyle=g; ctx.beginPath(); ctx.ellipse(kx,ky,kr*2.6,kr*1.4,0,0,7); ctx.fill(); }
    if(o.burn){ const g=ctx.createLinearGradient(0,y,0,y+ph); g.addColorStop(0,'rgba(20,8,0,.55)'); g.addColorStop(.18,'rgba(0,0,0,0)'); g.addColorStop(.82,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(20,8,0,.6)'); ctx.fillStyle=g; ctx.fillRect(0,y,w,ph); }
    ctx.fillStyle='rgba(12,5,0,.9)'; ctx.fillRect(0,y+ph-(o.gap||3),w,o.gap||3);
    if(o.joints){ ctx.fillRect(r()*w,y,2,ph); }
    if(o.screws){ ctx.fillStyle='rgba(30,30,30,.9)'; for(let x=40;x<w;x+=w/3){ ctx.beginPath(); ctx.arc(x+r()*20,y+ph*.5,2.2,0,7); ctx.fill(); } }
  }
}
function textTex(w,h,bg,draw){ return canvasTex(w,h,(c,W,H)=>{ c.fillStyle=bg; c.fillRect(0,0,W,H); draw(c,W,H); }); }

async function buildShop(photos){
  const g=new THREE.Group(); g.name='Negozio';
  const W=9, D=7, H=3.2;
  const add=(m,x,y,z)=>{ m.position.set(x,y,z); g.add(m); return m; };
  const box=(w,h,d,mat,x,y,z)=>add(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat),x,y,z);
  const cyl=(rt,rb,h,mat,x,y,z,seg=20)=>add(new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,seg),mat),x,y,z);
  const std=(name,o)=>new THREE.MeshStandardMaterial(Object.assign({name},o));

  const wallTex=canvasTex(1024,1024,(c,w,h)=>planks(c,w,h,{rows:8,colors:['#8a5a33','#7a4c2a','#94633a','#6e4425','#85532d'],grain:'40,18,4',burn:true,joints:true,knots:2,screws:true,seed:3}),[3,2.9]);
  const floorTex=canvasTex(1024,1024,(c,w,h)=>planks(c,w,h,{rows:9,colors:['#4a3022','#3f281c','#553726','#45301f','#4d3323'],grain:'15,8,3',joints:true,gap:2,seed:11}),[5,4]);
  const counterTex=canvasTex(1024,512,(c,w,h)=>planks(c,w,h,{rows:7,colors:['#a06c3e','#8a5a33','#ad7849','#93612f'],grain:'45,22,5',burn:true,knots:1,screws:true,seed:5}),[1.6,1]);
  const forestTex=canvasTex(1024,640,(c,w,h)=>{ const r=rnd(19);
    const sky=c.createLinearGradient(0,0,0,h); sky.addColorStop(0,'#b9c9b0'); sky.addColorStop(1,'#4c6a44'); c.fillStyle=sky; c.fillRect(0,0,w,h);
    for(let i=0;i<30;i++){ const x=r()*w, tw=8+r()*26; c.fillStyle=`rgba(${60+r()*40|0},${62+r()*30|0},${50+r()*20|0},${.6+r()*.35})`; c.beginPath(); c.moveTo(x,h); c.lineTo(x+tw*.3,0); c.lineTo(x+tw*.7,0); c.lineTo(x+tw,h); c.fill(); }
    for(let i=0;i<900;i++){ c.fillStyle=`rgba(${40+r()*70|0},${80+r()*80|0},${35+r()*40|0},${.25+r()*.45})`; c.beginPath(); c.arc(r()*w,r()*h*.85,3+r()*22,0,7); c.fill(); }
    for(let i=0;i<500;i++){ c.fillStyle=`rgba(230,240,210,${r()*.25})`; c.fillRect(r()*w,r()*h*.7,2,2); } },[1,1]);
  const M={
    wall:std('parete_legno',{map:wallTex, roughness:.78}),
    plaster:std('intonaco',{color:0xe9e6e0, roughness:.95}),
    floor:std('pavimento',{map:floorTex, roughness:.38, metalness:.05}),
    ceil:std('soffitto',{color:0xf1efeb, roughness:.95}),
    counter:std('bancone',{map:counterTex, roughness:.66}),
    top:std('piano_bancone',{color:0x6b4425, roughness:.45}),
    forest:std('parete_bosco',{map:forestTex, roughness:.9}),
    lightwood:std('legno_chiaro',{color:0xc08850, roughness:.6}),
    black:std('nero',{color:0x161616, roughness:.55, metalness:.3}),
    white:std('bianco',{color:0xf4f4f2, roughness:.5}),
    lamp:std('lampada',{color:0x55585b, roughness:.35, metalness:.75, side:THREE.DoubleSide}),
    glow:std('luce',{color:0xfff3d6, emissive:0xfff0cc, emissiveIntensity:1.2}),
    leather:std('pelle',{color:0x5a341c, roughness:.5, metalness:.05}),
    glass:std('vetro',{color:0xcfe6ee, roughness:.05, metalness:.1, transparent:true, opacity:.22}),
    steel:std('acciaio',{color:0xb0b0b0, roughness:.3, metalness:.9}),
    blue:std('blu_cavalletto',{color:0x1f5fd6, roughness:.4, metalness:.4}),
    turn:std('pedana',{color:0x1a1a1a, roughness:.35, metalness:.4}),
    green:std('pianta',{color:0x3b6b33, roughness:.8}),
    pot:std('vaso',{color:0x2b2b2b, roughness:.6})
  };

  // --- stanza
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M.floor); floor.rotation.x=-Math.PI/2; floor.name='pavimento'; g.add(floor);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D),M.ceil); ceil.rotation.x=Math.PI/2; ceil.position.y=H; g.add(ceil);
  const wall=(w,x,z,ry,mat)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,H),mat); m.position.set(x,H/2,z); m.rotation.y=ry; g.add(m); return m; };
  wall(W,0,-D/2,0,M.wall); wall(D,-W/2,0,Math.PI/2,M.wall); wall(D,W/2,0,-Math.PI/2,M.wall);
  wall(W,0,D/2,Math.PI,M.plaster);
  // vetrina luminosa (luce del giorno) con montanti
  const day=std('vetrina_giorno',{color:0xdfeaf2, emissive:0xcfe3f0, emissiveIntensity:.9});
  const win=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.3),day); win.position.set(1.6,1.35,D/2-.01); win.rotation.y=Math.PI; g.add(win);
  for(const x of [-.5,1.6,3.7]) box(.06,2.4,.06,M.black,x,1.35,D/2-.04);
  box(4.3,.06,.06,M.black,1.6,2.52,D/2-.04); box(4.3,.06,.06,M.black,1.6,.2,D/2-.04);
  // controsoffitto ribassato
  box(W,.22,1.3,M.ceil,0,H-.11,-1.0);
  // battiscopa
  box(W,.08,.015,M.black,0,.04,-D/2+.01);
  const bl=box(D,.08,.015,M.black,-W/2+.01,.04,0); bl.rotation.y=Math.PI/2;
  const br=box(D,.08,.015,M.black,W/2-.01,.04,0); br.rotation.y=Math.PI/2;

  // --- parete bosco + finestra officina + TV
  const fw=new THREE.Mesh(new THREE.PlaneGeometry(4.4,2.9),M.forest); fw.position.set(.5,1.45,-D/2+.01); g.add(fw);
  const offTex=textTex(512,256,'#1a2a30',(c,w,h)=>{ c.fillStyle='rgba(255,255,255,.08)'; for(let i=0;i<6;i++) c.fillRect(i*90,0,40,h); c.fillStyle='#f2f2f2'; c.font='bold 64px Arial'; c.textAlign='center'; c.fillText('OFFICINA',w/2,h*.45); c.font='28px Arial'; c.fillText('SERVICE',w/2,h*.65); });
  const offW=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9),std('finestra_officina',{map:offTex, roughness:.2, metalness:.1})); offW.position.set(1.9,1.65,-D/2+.02); g.add(offW);
  [[1.9,2.12,1.5,.06],[1.9,1.18,1.5,.06],[1.17,1.65,.06,1.0],[2.63,1.65,.06,1.0]].forEach(([x,y,w,h])=>box(w,h,.06,M.lightwood,x,y,-D/2+.04));
  const tvTex=textTex(512,288,'#0d1b2a',(c,w,h)=>{ const gr=c.createLinearGradient(0,0,w,h); gr.addColorStop(0,'#2d5b7c'); gr.addColorStop(1,'#13283a'); c.fillStyle=gr; c.fillRect(0,0,w,h);
    c.strokeStyle='rgba(255,255,255,.85)'; c.lineWidth=8; c.beginPath(); c.arc(w*.33,h*.62,46,0,7); c.stroke(); c.beginPath(); c.arc(w*.67,h*.62,46,0,7); c.stroke();
    c.beginPath(); c.moveTo(w*.33,h*.62); c.lineTo(w*.45,h*.35); c.lineTo(w*.6,h*.35); c.lineTo(w*.67,h*.62); c.moveTo(w*.45,h*.35); c.lineTo(w*.52,h*.62); c.lineTo(w*.6,h*.35); c.stroke(); });
  box(1.05,.62,.05,M.black,-.75,2.12,-D/2+.05);
  const tv=new THREE.Mesh(new THREE.PlaneGeometry(.98,.55),std('tv',{map:tvTex, emissive:0xffffff, emissiveMap:tvTex, emissiveIntensity:.7})); tv.position.set(-.75,2.12,-D/2+.08); g.add(tv);

  // --- bancone a doghe con oggetti
  box(3.0,1.02,.78,M.counter,.5,.51,-2.3);
  box(.02,1.02,.78,M.counter,-1.0,.51,-2.3);
  box(3.12,.05,.9,M.top,.5,1.045,-2.3);
  box(3.0,.06,.02,M.black,.5,.03,-1.905);
  const badge=textTex(256,256,'#111',(c,w,h)=>{ c.fillStyle='#f2f2f2'; c.beginPath(); c.arc(w/2,h/2,118,0,7); c.fill(); c.fillStyle='#111'; c.beginPath(); c.arc(w/2,h/2,108,0,7); c.fill();
    c.fillStyle='#f2f2f2'; c.fillRect(w*.3,h*.3,w*.36,h*.4); c.fillRect(w*.66,h*.45,w*.12,h*.1); c.fillStyle='#111';
    c.beginPath(); c.moveTo(w*.36,h*.36); c.lineTo(w*.6,h*.36); c.lineTo(w*.48,h*.48); c.fill(); c.beginPath(); c.moveTo(w*.36,h*.64); c.lineTo(w*.6,h*.64); c.lineTo(w*.48,h*.52); c.fill(); });
  const bd=new THREE.Mesh(new THREE.CircleGeometry(.24,48),std('insegna',{map:badge, roughness:.5})); bd.position.set(-.3,.6,-1.9); g.add(bd);
  box(.56,.36,.03,M.black,1.15,1.31,-2.45); box(.52,.32,.005,std('schermo',{color:0x223344, emissive:0x1d3550, emissiveIntensity:.8}),1.15,1.31,-2.433);
  box(.06,.12,.06,M.black,1.15,1.11,-2.47); box(.22,.012,.16,M.black,1.15,1.075,-2.47);
  box(.42,.02,.14,M.black,1.15,1.08,-2.2); box(.1,.05,.16,M.black,.65,1.095,-2.2);
  [[-.4,0x2266cc],[-.2,0xdddd22],[0,0xcc3322]].forEach(([x,c])=>box(.14,.16,.1,std('espositore',{color:c,roughness:.6}),x,1.15,-2.15));
  box(.34,.2,.22,M.lightwood,-.75,1.17,-2.3);
  cyl(.04,.04,.1,M.white,1.6,1.12,-2.15); cyl(.035,.035,.12,M.black,1.75,1.13,-2.2);
  const board=box(.32,.42,.02,M.white,1.85,1.3,-2.35); board.rotation.y=-.3;
  // pedana girevole
  cyl(.95,1.0,.06,M.turn,0,.03,0,64).name='pedana_base';
  const tt=new THREE.Object3D(); tt.name='ATTACH_turntable'; tt.position.set(0,.06,0); g.add(tt);

  // --- lampade industriali + faretti
  let li=1; const light=(x,y,z)=>{ const a=new THREE.Object3D(); a.name='ATTACH_light_'+(li++); a.position.set(x,y,z); g.add(a); };
  [-.45,.5,1.45].forEach(x=>{
    cyl(.005,.005,.95,M.black,x,H-.475,-2.3,6);
    cyl(.07,.07,.12,M.lamp,x,H-1.0,-2.3);
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(.1,.26,.3,32,1,true),M.lamp); shade.position.set(x,H-1.2,-2.3); g.add(shade);
    cyl(.255,.255,.01,M.glow,x,H-1.345,-2.3,32);
    light(x,H-1.42,-2.3);
  });
  for(let ix=-3.5;ix<=3.5;ix+=1.75) for(const iz of [-1.0,1.3,2.8]){ const y = iz===-1.0? H-.222 : H-.004; cyl(.07,.07,.01,M.glow,ix,y,iz,20); cyl(.085,.085,.008,M.white,ix,y+.002,iz,20); }
  light(-1.75,H-.3,1.3); light(1.75,H-.3,1.3); light(0,H-.3,2.8);

  // --- surf appeso
  const surf=new THREE.Mesh(new THREE.SphereGeometry(1,40,16),std('surf',{color:0xf3f1ea, roughness:.3})); surf.scale.set(1.05,.035,.27); surf.position.set(-.9,H-.32,1.9); surf.rotation.y=.35; g.add(surf);
  const stripe=new THREE.Mesh(new THREE.BoxGeometry(2.0,.012,.012),M.black); stripe.position.set(-.9,H-.355,1.9); stripe.rotation.y=.35; g.add(stripe);
  [-.5,.5].forEach(k=>cyl(.004,.004,.3,M.black,-.9+Math.cos(.35)*k,H-.15,1.9-Math.sin(.35)*k,6));

  // --- orologio a muro
  const clock=new THREE.Group(); clock.name='Orologio'; clock.position.set(-2.7,2.35,-D/2+.03); g.add(clock);
  clock.add(new THREE.Mesh(new THREE.TorusGeometry(.17,.018,12,48),M.black));
  const face=new THREE.Mesh(new THREE.CircleGeometry(.165,48),M.white); face.position.z=.005; clock.add(face);
  for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, t=new THREE.Mesh(new THREE.BoxGeometry(i%3?.008:.014, i%3?.02:.03, .004),M.black);
    t.position.set(Math.sin(a)*.145,Math.cos(a)*.145,.008); t.rotation.z=-a; clock.add(t); }
  const hand=(name,len,wid,mat,z)=>{ const p=new THREE.Group(); p.name=name; p.position.z=z; const m=new THREE.Mesh(new THREE.BoxGeometry(wid,len,.003),mat); m.position.y=len/2-.015; p.add(m); clock.add(p); return p; };
  hand('CLOCK_hour',.09,.012,M.black,.012); hand('CLOCK_minute',.135,.008,M.black,.015);
  hand('CLOCK_second',.14,.003,std('lancetta_rossa',{color:0xc0392b}),.018);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.01,12),M.black); pin.rotation.x=Math.PI/2; pin.position.z=.02; clock.add(pin);

  // --- condizionatore + torre vetrina
  box(.92,.3,.22,M.white,-3.55,2.78,-D/2+.12); box(.8,.02,.02,std('fessura',{color:0x999999}),-3.55,2.66,-D/2+.235);
  box(.52,1.95,.5,M.black,-2.05,.975,-3.15);
  box(.46,1.4,.44,M.glass,-2.05,1.2,-3.12);
  box(.02,1.4,.02,M.glow,-2.29,1.2,-2.89);
  for(let k=0;k<4;k++){ box(.44,.01,.42,M.glass,-2.05,.6+k*.38,-3.12); [0xcc3399,0x33aa55,0xffcc00].forEach((c,j)=>box(.06,.05,.06,std('accessorio',{color:c}),-2.18+j*.12,.64+k*.38,-3.1)); }

  // --- frigo delle bevande (porta a vetro illuminata, bottiglie e borracce)
  const fx=-2.85, fz=-3.18;
  box(.62,1.85,.6,std('frigo',{color:0x1b1b1b, roughness:.4, metalness:.5}),fx,.925,fz);
  box(.54,1.5,.02,std('frigo_luce',{color:0xe8f4ff, emissive:0xdff0ff, emissiveIntensity:.55}),fx,1.0,fz+.27);
  box(.54,1.5,.01,M.glass,fx,1.0,fz+.305);
  box(.02,.5,.03,M.steel,fx+.24,1.0,fz+.32);
  const fridgeTex=textTex(256,64,'#111',(c,w,h)=>{ c.fillStyle='#f2f2f2'; c.font='bold 34px Arial'; c.textAlign='center'; c.fillText('BEVANDE',w/2,h*.68); });
  const fl=new THREE.Mesh(new THREE.PlaneGeometry(.5,.12),std('frigo_insegna',{map:fridgeTex})); fl.position.set(fx,1.86,fz+.305); g.add(fl);
  const drink=[0x2a6fd6,0x18b0a8,0xf2c200,0xd8322a,0xf4f4f4,0x7fff00];
  for(let r=0;r<4;r++){ box(.52,.01,.5,M.glass,fx,.42+r*.36,fz);
    for(let k=0;k<6;k++) cyl(.028,.028,.2,std('bottiglia',{color:drink[(r*2+k)%6], roughness:.3}),fx-.21+k*.084,.53+r*.36,fz+.12,12); }

  // --- parete sinistra: scarpe su mensoline, Chesterfield, tavolino
  const shoeCols=[0xf2f2f2,0x1c1c1c,0x3a4a3a,0x8a1f1f,0x6b6b6b,0x2b3b5b,0xd9c9a0];
  for(let row=0;row<6;row++) for(let col=0;col<4;col++){
    const z=-1.2+col*.42, y=.55+row*.32, c=shoeCols[(row*5+col*3)%shoeCols.length];
    box(.14,.012,.26,M.lightwood,-W/2+.08,y,z);
    const sm=std('scarpa',{color:c, roughness:.6});
    const shoe=new THREE.Group(); shoe.position.set(-W/2+.1,y+.04,z); shoe.rotation.y=Math.PI/2; g.add(shoe);
    shoe.add(new THREE.Mesh(new THREE.BoxGeometry(.24,.06,.09),sm));
    const toe=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),sm); toe.scale.set(1,.6,.9); toe.position.set(.1,-.005,0); shoe.add(toe);
    const sole=new THREE.Mesh(new THREE.BoxGeometry(.26,.012,.095),M.black); sole.position.y=-.035; shoe.add(sole);
  }
  const sofa=new THREE.Group(); sofa.name='Chesterfield'; sofa.position.set(-W/2+.5,0,1.95); sofa.rotation.y=Math.PI/2; g.add(sofa);
  const sb=(w,h,d,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M.leather); m.position.set(x,y,z); sofa.add(m); return m; };
  sb(1.8,.25,.85,0,.3,0); sb(1.5,.15,.62,0,.5,.06); sb(1.9,.55,.2,0,.6,-.36);
  [-1,1].forEach(s=>{ sb(.2,.42,.85,s*.92,.5,0); const arm=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,.85,16),M.leather); arm.rotation.x=Math.PI/2; arm.position.set(s*.92,.72,0); sofa.add(arm); });
  for(let i=0;i<9;i++) for(let j=0;j<2;j++){ const t=new THREE.Mesh(new THREE.SphereGeometry(.012,6,4),M.black); t.position.set(-.8+i*.2,.52+j*.18,-.255); sofa.add(t); }
  [-.8,.8].forEach(x=>[-.35,.35].forEach(z=>{ const f=new THREE.Mesh(new THREE.CylinderGeometry(.025,.02,.18,8),M.black); f.position.set(x,.09,z); sofa.add(f); }));
  box(.6,.36,.45,M.lightwood,-W/2+1.45,.18,1.95);
  [0xd0d0c8,0x405060,0xb03030].forEach((c,i)=>{ const r=box(.24,.012,.3,std('rivista',{color:c}),-W/2+1.4+i*.05,.37+i*.012,1.9+i*.03); r.rotation.y=i*.25; });

  // --- parete destra: stender abbigliamento, zaini, caschi
  const tee=[0xd8322a,0x1d1d1d,0x2a6fd6,0x18b0a8,0xf2c200,0x5a5a5a,0x0f3d2e,0xff7a1a,0x7a1f4a,0xf4f4f4];
  [[1.55,.6,.85],[0.95,.42,.62]].forEach(([y,len,depth],k)=>{
    const rail=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,2.6,10),M.steel); rail.rotation.x=Math.PI/2; rail.position.set(W/2-.35,y,-1.75); g.add(rail);
    [-3.0,-.5].forEach(z=>box(.32,.02,.02,M.steel,W/2-.2,y,z));
    for(let i=0;i<30;i++){ const z=-2.95+i*.08, c=tee[(i*7+k*3)%tee.length];
      box(depth*.62,len,.03,std('capo',{color:c, roughness:.85}),W/2-.35,y-.04-len/2,z);
      box(.004,.05,.004,M.steel,W/2-.35,y+.02,z); }
  });
  const pack=[0x2c3e50,0x8e2b1f,0x3d5a3a,0x222222,0x6c5b3b];
  for(let i=0;i<5;i++){ const z=-2.9+i*.55, pm=std('zaino',{color:pack[i],roughness:.8}); box(.16,.42,.3,pm,W/2-.1,2.4,z);
    const top=new THREE.Mesh(new THREE.SphereGeometry(.15,12,8,0,Math.PI*2,0,Math.PI/2),pm); top.scale.set(.55,.6,1); top.position.set(W/2-.1,2.61,z); g.add(top); }
  [0xf2f2f2,0x111111,0xe6d200,0x2a6fd6].forEach((c,i)=>{ const h=new THREE.Mesh(new THREE.SphereGeometry(.13,20,12,0,Math.PI*2,0,Math.PI/2),std('casco',{color:c,roughness:.35})); h.position.set(W/2-.16,1.98,-2.9+i*.7); h.scale.set(1,.9,1.25); g.add(h);
    box(.02,.04,.16,M.black,W/2-.29,2.0,-2.9+i*.7); });
  // pianta
  cyl(.2,.16,.42,M.pot,W/2-.5,.21,D/2-.5);
  for(let i=0;i<14;i++){ const a=i*2.4, l=new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),M.green); l.scale.set(.5,1.3,.25); l.position.set(W/2-.5+Math.cos(a)*.15,.75+(i%4)*.12,D/2-.5+Math.sin(a)*.15); l.rotation.set(Math.cos(a)*.6,a,Math.sin(a)*.6); g.add(l); }

  // --- scaffale in legno chiaro con caschi e borracce
  const sx=-3.3, sz=D/2-.25;
  [-.6,.6].forEach(dx=>box(.04,2.4,.4,M.lightwood,sx+dx,1.2,sz));
  for(let k=0;k<5;k++){ box(1.24,.04,.4,M.lightwood,sx,.25+k*.5,sz);
    for(let j=0;j<3;j++){ const c=[0x111111,0xf2f2f2,0x7fff00,0xff2a6d,0x2a6fd6][(k+j)%5];
      if(k%2){ const h=new THREE.Mesh(new THREE.SphereGeometry(.12,16,10,0,Math.PI*2,0,Math.PI/2),std('casco',{color:c,roughness:.35})); h.position.set(sx-.38+j*.38,.27+k*.5,sz); g.add(h); }
      else cyl(.035,.035,.22,std('borraccia',{color:c,roughness:.4}),sx-.38+j*.38,.38+k*.5,sz); } }

  // --- quadri con le foto del negozio
  const PLACES=[{x:-W/2+.03,y:1.95,z:-2.2,ry:Math.PI/2,h:.8},{x:-3.6,y:1.55,z:-D/2+.03,ry:0,h:.7},{x:W/2-.03,y:2.62,z:-.2,ry:-Math.PI/2,h:.38}];
  for(let i=0;i<Math.min(photos.length,PLACES.length);i++){
    const img=new Image(); img.src=photos[i]; await img.decode();
    const tex=new THREE.Texture(img); tex.needsUpdate=true; tex.encoding=THREE.sRGBEncoding;
    const P=PLACES[i], w=P.h*img.width/img.height;
    const fr=new THREE.Group(); fr.name='Quadro_'+(i+1); fr.position.set(P.x,P.y,P.z); fr.rotation.y=P.ry; g.add(fr);
    fr.add(new THREE.Mesh(new THREE.BoxGeometry(w+.07,P.h+.07,.025),M.black));
    const pass=new THREE.Mesh(new THREE.PlaneGeometry(w+.03,P.h+.03),M.white); pass.position.z=.0135; fr.add(pass);
    const pic=new THREE.Mesh(new THREE.PlaneGeometry(w,P.h),std('foto_'+(i+1),{map:tex, roughness:.4})); pic.position.z=.014; fr.add(pic);
  }

  // --- bici esposte e supporti
  const disp=(i,x,y,z,ry)=>{ const a=new THREE.Object3D(); a.name='ATTACH_display_'+i; a.position.set(x,y,z); a.rotation.set(0,ry,0); g.add(a); };
  disp(1,-W/2+.18,1.45,1.95,Math.PI/2);    // appesa sopra il Chesterfield
  disp(2,W/2-.45,0,.75,-Math.PI/2);        // a terra parete destra
  disp(3,2.9,.22,2.25,-.9);                // sul cavalletto da officina
  disp(4,-1.6,0,2.85,Math.PI);             // in rastrelliera
  disp(5,-W/2+.18,1.6,-2.55,Math.PI/2);    // appesa vicino alla vetrina
  [[-W/2+.05,2.0,1.95],[-W/2+.05,2.15,-2.55]].forEach(p=>box(.08,.05,.3,M.black,p[0],p[1],p[2]));
  for(let i=0;i<3;i++){ const arc=new THREE.Mesh(new THREE.TorusGeometry(.16,.012,8,24,Math.PI),M.black); arc.position.set(-2.4+i*.8,0,3.05); g.add(arc); }
  cyl(.018,.018,1.15,M.blue,2.9,.58,2.25,10);
  [0,2.1,4.2].forEach(a=>{ const l=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.6,8),M.blue); l.position.set(2.9+Math.cos(a)*.22,.08,2.25+Math.sin(a)*.22); l.rotation.set(Math.sin(a)*1.3,0,-Math.cos(a)*1.3); g.add(l); });
  box(.1,.08,.08,M.black,2.9,1.15,2.25);
  return g;
}
async function exportShop(photos){ return [{path:'ambiente/negozio/3d/modello.glb', b64: await toGLB(await buildShop(photos||[]))}]; }
