/* Ambiente negozio: pareti a doghe di legno, pavimento in parquet scuro, bancone, parete verde "bosco",
   scaffali, lampade a sospensione, pedana girevole. Unità metri, origine = centro della pedana a terra.
   Punti: ATTACH_turntable (centro pedana, in cima), ATTACH_light_1..n (lampade), ATTACH_display_1..n (bici esposte, con rotazione). */

function canvasTex(w,h,draw,rep){
  const c=document.createElement('canvas'); c.width=w; c.height=h; draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c); t.wrapS=t.wrapT=THREE.RepeatWrapping; if(rep) t.repeat.set(rep[0],rep[1]); return t;
}
function rnd(seed){ let s=seed; return ()=>{ s=(s*16807)%2147483647; return s/2147483647; }; }
function planks(ctx,w,h,opt){
  const r=rnd(opt.seed||7), n=opt.rows;
  for(let i=0;i<n;i++){
    const y=i*h/n, base=opt.colors[Math.floor(r()*opt.colors.length)];
    ctx.fillStyle=base; ctx.fillRect(0,y,w,h/n);
    for(let k=0;k<40;k++){ ctx.strokeStyle=`rgba(${opt.grain},${0.05+r()*0.08})`; ctx.lineWidth=1+r()*2; ctx.beginPath();
      const yy=y+r()*h/n; ctx.moveTo(0,yy); for(let x=0;x<=w;x+=w/8) ctx.lineTo(x, yy+(r()-.5)*4); ctx.stroke(); }
    if(opt.burn){ const g=ctx.createLinearGradient(0,y,0,y+h/n); g.addColorStop(0,'rgba(20,8,0,.35)'); g.addColorStop(.15,'rgba(0,0,0,0)'); g.addColorStop(.85,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(20,8,0,.45)'); ctx.fillStyle=g; ctx.fillRect(0,y,w,h/n); }
    ctx.fillStyle='rgba(15,6,0,.8)'; ctx.fillRect(0,y+h/n-3,w,3);
    if(opt.joints){ const jx=r()*w; ctx.fillRect(jx,y,3,h/n); }
  }
}
function buildShop(){
  const g=new THREE.Group(); g.name='Negozio';
  const W=9, D=7, H=3.2;
  const wallTex=canvasTex(1024,1024,(c,w,h)=>planks(c,w,h,{rows:8,colors:['#8a5a33','#7a4c2a','#94633a','#6e4425'],grain:'40,20,5',burn:true,joints:true,seed:3}),[3,1.6]);
  const floorTex=canvasTex(1024,1024,(c,w,h)=>planks(c,w,h,{rows:10,colors:['#4a3022','#3f281c','#553726','#45301f'],grain:'20,10,5',joints:true,seed:11}),[4,3]);
  const counterTex=canvasTex(1024,512,(c,w,h)=>planks(c,w,h,{rows:7,colors:['#9a6a3e','#8a5a33','#a5744a'],grain:'50,25,5',burn:true,seed:5}),[1.4,1]);
  const forestTex=canvasTex(1024,512,(c,w,h)=>{ const r=rnd(19); c.fillStyle='#2f4a2c'; c.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){ c.fillStyle=`rgba(${60+r()*60|0},${90+r()*70|0},${50+r()*40|0},${.25+r()*.4})`; c.beginPath(); c.arc(r()*w,r()*h,8+r()*40,0,7); c.fill(); }
    for(let i=0;i<26;i++){ const x=r()*w, tw=6+r()*18; c.fillStyle=`rgba(${70+r()*40|0},${70+r()*30|0},${60+r()*20|0},.85)`; c.fillRect(x,0,tw,h); }
    for(let i=0;i<300;i++){ c.fillStyle=`rgba(200,220,190,${r()*.15})`; c.fillRect(r()*w,r()*h,2,2); } },[1,1]);
  const M={
    wall:new THREE.MeshStandardMaterial({name:'parete_legno', map:wallTex, roughness:.8}),
    floor:new THREE.MeshStandardMaterial({name:'pavimento', map:floorTex, roughness:.55, metalness:.05}),
    ceil:new THREE.MeshStandardMaterial({name:'soffitto', color:0xd9d6d0, roughness:.95}),
    counter:new THREE.MeshStandardMaterial({name:'bancone', map:counterTex, roughness:.7}),
    top:new THREE.MeshStandardMaterial({name:'piano_bancone', color:0x5a3a22, roughness:.5}),
    forest:new THREE.MeshStandardMaterial({name:'parete_bosco', map:forestTex, roughness:.9}),
    shelf:new THREE.MeshStandardMaterial({name:'scaffale', color:0xb07a45, roughness:.7}),
    black:new THREE.MeshStandardMaterial({name:'nero', color:0x161616, roughness:.6, metalness:.3}),
    lamp:new THREE.MeshStandardMaterial({name:'lampada', color:0x4a4d50, roughness:.4, metalness:.7, side:THREE.DoubleSide}),
    glow:new THREE.MeshStandardMaterial({name:'luce', color:0xfff3d6, emissive:0xfff0cc, emissiveIntensity:1}),
    screen:new THREE.MeshStandardMaterial({name:'schermo', color:0x1d3550, emissive:0x223a55, emissiveIntensity:.6}),
    turn:new THREE.MeshStandardMaterial({name:'pedana', color:0x1a1a1a, roughness:.35, metalness:.4}),
    turnTop:new THREE.MeshStandardMaterial({name:'pedana_legno', map:counterTex, roughness:.6})
  };
  const box=(w,h,d,mat,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat); m.position.set(x,y,z); g.add(m); return m; };
  // stanza
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,D), M.floor); floor.rotation.x=-Math.PI/2; floor.name='pavimento'; g.add(floor);
  const ceil=new THREE.Mesh(new THREE.PlaneGeometry(W,D), M.ceil); ceil.rotation.x=Math.PI/2; ceil.position.y=H; g.add(ceil);
  const wall=(w,x,z,ry,mat)=>{ const m=new THREE.Mesh(new THREE.PlaneGeometry(w,H), mat); m.position.set(x,H/2,z); m.rotation.y=ry; g.add(m); return m; };
  wall(W,0,-D/2,0,M.wall); wall(W,0,D/2,Math.PI,M.wall); wall(D,-W/2,0,Math.PI/2,M.wall); wall(D,W/2,0,-Math.PI/2,M.wall);
  // parete verde dietro il bancone
  const fw=new THREE.Mesh(new THREE.PlaneGeometry(4.2,2.5), M.forest); fw.position.set(.4,1.35,-D/2+.01); g.add(fw);
  // bancone
  box(2.8,1.02,.75,M.counter,.4,.51,-2.35); box(2.9,.05,.85,M.top,.4,1.045,-2.35);
  box(.55,.36,.04,M.black,.9,1.27,-2.5); box(.5,.31,.01,M.screen,.9,1.27,-2.478); box(.08,.2,.08,M.black,.9,1.12,-2.5);
  // logo pedale sul bancone (pannello bianco e nero)
  box(.5,.5,.02,new THREE.MeshStandardMaterial({name:'insegna', color:0x111111}),.4,.55,-1.965);
  box(.36,.36,.025,new THREE.MeshStandardMaterial({name:'insegna_bianco', color:0xf2f2f2}),.4,.55,-1.96);
  // scaffalature a sinistra
  for(let i=0;i<2;i++){ const x=-4.2, z=-1.6+i*1.2;
    box(.45,2.6,.04,M.shelf,x,1.3,z-.5); box(.45,2.6,.04,M.shelf,x,1.3,z+.5);
    for(let k=0;k<5;k++){ box(.45,.04,1.0,M.shelf,x,.3+k*.55,z);
      for(let j=0;j<3;j++){ const col=[0x222222,0xf0f0f0,0x2f6b3a,0x8b1e1e,0x335577][(i*7+k*3+j)%5];
        if(k%2) { const h=new THREE.Mesh(new THREE.SphereGeometry(.12,16,10,0,Math.PI*2,0,Math.PI/2), new THREE.MeshStandardMaterial({name:'casco',color:col,roughness:.4})); h.position.set(x,.32+k*.55,z-.3+j*.3); g.add(h); }
        else box(.28,.1,.12,new THREE.MeshStandardMaterial({name:'scarpa',color:col,roughness:.6}),x,.37+k*.55,z-.3+j*.3); } } }
  // espositore vetrina nero
  box(.5,1.9,.5,M.black,-2.6,.95,-3.1); box(.44,1.4,.44,new THREE.MeshStandardMaterial({name:'vetro',color:0xbfd8e0,transparent:true,opacity:.25,roughness:.05}),-2.6,1.15,-3.1);
  // lampade a sospensione sopra il bancone + faretti
  let li=1;
  [-.5,.4,1.3].forEach(x=>{
    const cord=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.9,6),M.black); cord.position.set(x,H-.45,-2.35); g.add(cord);
    const shade=new THREE.Mesh(new THREE.CylinderGeometry(.08,.24,.28,24,1,true),M.lamp); shade.position.set(x,H-1.02,-2.35); g.add(shade);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.02,16),M.lamp); cap.position.set(x,H-.88,-2.35); g.add(cap);
    const bulb=new THREE.Mesh(new THREE.SphereGeometry(.05,12,8),M.glow); bulb.position.set(x,H-1.1,-2.35); g.add(bulb);
    const a=new THREE.Object3D(); a.name='ATTACH_light_'+(li++); a.position.set(x,H-1.15,-2.35); g.add(a);
  });
  for(let ix=-3;ix<=3;ix+=1.5) for(let iz=-2;iz<=2;iz+=2){ const d=new THREE.Mesh(new THREE.CylinderGeometry(.07,.07,.01,16),M.glow); d.position.set(ix,H-.005,iz); g.add(d); }
  // pedana girevole
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.95,1.0,.06,64),M.turn); base.position.y=.03; base.name='pedana_base'; g.add(base);
  const tt=new THREE.Object3D(); tt.name='ATTACH_turntable'; tt.position.set(0,.06,0); g.add(tt);
  // posizioni bici esposte (appese a parete e a terra)
  const disp=(i,x,y,z,ry,rz)=>{ const a=new THREE.Object3D(); a.name='ATTACH_display_'+i; a.position.set(x,y,z); a.rotation.set(0,ry,rz||0); g.add(a); };
  disp(1,-4.35,1.55,1.6,Math.PI/2,0);      // appesa parete sinistra
  disp(2,4.3,.0,-.85,-Math.PI/2,0);        // a terra parete destra
  disp(3,4.3,.0,.85,-Math.PI/2,0);
  disp(4,-1.8,.0,2.9,Math.PI,0);           // a terra davanti
  disp(5,2.6,1.6,-3.45,0,0);               // appesa parete di fondo
  // supporti appendibici
  [[-4.47,2.0,1.6],[2.6,2.05,-3.47]].forEach(p=>box(.06,.06,.25,M.black,p[0],p[1],p[2]));
  return g;
}
async function exportShop(){ return [{path:'ambiente/negozio.glb', b64: await toGLB(buildShop())}]; }
