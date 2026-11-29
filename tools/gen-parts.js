/* Generatore dei modelli 3D dei componenti (.glb) e del catalogo.
   Unità: metri. Assi: Y in alto, X in avanti (senso di marcia), Z verso il lato destro della bici.
   Materiali chiamati "COLOR" vengono ricolorati dal sito con il colore scelto dal cliente. */

function P(id, brand, model, price, s){ return { id, brand, model, name: brand ? brand+' '+model : model, price, s }; }
const CATALOG = [
  { key:'frame', label:'Telaio', folder:'telai', options:[
    P('pinarello','Pinarello','Dogma F',6500,{carbon:true,aero:1.55,drop:.72,slope:.02,tube:1.1}),
    P('colnago','Colnago','V4Rs',5900,{carbon:true,aero:1.35,drop:.74,slope:.03}),
    P('specialized','Specialized','S-Works Tarmac SL8',5500,{carbon:true,aero:1.45,drop:.7,slope:.04}),
    P('trek','Trek','Madone SLR Gen 8',5200,{carbon:true,aero:1.7,drop:.7,slope:.03,tube:1.1}),
    P('cervelo','Cervélo','R5',5500,{carbon:true,aero:1.1,drop:.8,slope:.03,tube:.9}),
    P('canyon','Canyon','Ultimate CFR',3800,{carbon:true,aero:1.25,drop:.72,slope:.04}),
    P('bianchi','Bianchi','Specialissima RC',5200,{carbon:true,aero:1.2,drop:.76,slope:.02,tube:.92}),
    P('cannondale','Cannondale','SuperSix EVO LAB71',5000,{carbon:true,aero:1.5,drop:.68,slope:.04}),
    P('giant','Giant','TCR Advanced SL',3300,{carbon:true,aero:1.15,drop:.9,slope:.08}),
    P('scott','Scott','Addict RC Ultimate',4800,{carbon:true,aero:1.2,drop:.7,slope:.04,tube:.95})
  ]},
  { key:'bar', label:'Manubrio', folder:'manubri', options:[
    P('enve','ENVE','SES AR Road Bar',380,{kind:'aero',w:.2}),
    P('zipp','Zipp','Service Course SL-70 Aero',330,{kind:'aero',w:.21}),
    P('deda','Deda','Alanera DCR',650,{kind:'integrated',w:.2}),
    P('vision','Vision','Metron 5D ACR',600,{kind:'integrated',w:.21}),
    P('pro','PRO','Vibe Carbon',290,{kind:'drop',w:.2}),
    P('3t','3T','Superergo Team',280,{kind:'drop',w:.21}),
    P('fsa','FSA','K-Force Compact',300,{kind:'drop',w:.21}),
    P('ritchey','Ritchey','WCS VentureMax',120,{kind:'flare',w:.22}),
    P('easton','Easton','EC70 AX',170,{kind:'flare',w:.22}),
    P('renthal','Renthal','FatBar Carbon 35',170,{kind:'riser',w:.38})
  ]},
  { key:'pedals', label:'Pedali', folder:'pedali', options:[
    P('shimano','Shimano','Dura-Ace PD-R9100',230,{kind:'road'}),
    P('look','Look','Kéo Blade Carbon',150,{kind:'road',blade:true}),
    P('time','Time','Xpro 12',250,{kind:'road'}),
    P('speedplay','Wahoo','Speedplay Zero',200,{kind:'speedplay'}),
    P('favero','Favero','Assioma Duo (misuratore di potenza)',700,{kind:'power'}),
    P('garmin','Garmin','Rally RS200 (misuratore di potenza)',1050,{kind:'power'}),
    P('crank','Crankbrothers','Candy 7',170,{kind:'spd'}),
    P('ht','HT Components','X2',130,{kind:'spd'}),
    P('dmr','DMR','Vault',150,{kind:'flat',w:1.1}),
    P('raceface','Race Face','Chester',60,{kind:'flat',w:1})
  ]},
  { key:'wheels', label:'Ruote', folder:'ruote', options:[
    P('zipp','Zipp','404 Firecrest',2000,{depth:58,spokes:24}),
    P('enve','ENVE','SES 4.5',2900,{depth:52,spokes:24}),
    P('campagnolo','Campagnolo','Bora Ultra WTO 45',2900,{depth:45,spokes:21}),
    P('dt','DT Swiss','ARC 1100 Dicut 50',2600,{depth:50,spokes:20}),
    P('roval','Roval','Rapide CLX II',2700,{depth:55,spokes:21}),
    P('mavic','Mavic','Cosmic SLR 45',1800,{depth:45,spokes:24}),
    P('fulcrum','Fulcrum','Racing Zero',1100,{depth:25,spokes:21,alu:true}),
    P('shimano','Shimano','Dura-Ace C50',2400,{depth:50,spokes:24}),
    P('hunt','Hunt','44 Aerodynamicist',1100,{depth:44,spokes:24}),
    P('bontrager','Bontrager','Aeolus RSL 51',2400,{depth:51,spokes:24})
  ]},
  { key:'saddle', label:'Sellino', folder:'sellini', options:[
    P('prologo','Prologo','Dimension',179,{kind:'perf',len:.245,rw:.0715,nw:.017,hole:[.068,.0105],stripe:true}),
    P('fizik','Fizik','Antares Versus Evo',220,{kind:'perf',len:.274,rw:.067,nw:.016,hole:[.085,.006]}),
    P('selleitalia','Selle Italia','SLR Boost Superflow',200,{kind:'perf',len:.248,rw:.068,nw:.017,hole:[.06,.012]}),
    P('specialized','Specialized','Power Pro',170,{kind:'perf',len:.24,rw:.0715,nw:.02,hole:[.07,.014]}),
    P('sanmarco','Selle San Marco','Shortfit 2.0',150,{kind:'perf',len:.25,rw:.07,nw:.018,hole:[.06,.011]}),
    P('ergon','Ergon','SR Pro',150,{kind:'perf',len:.26,rw:.07,nw:.018,hole:[.07,.009]}),
    P('smp','Selle SMP','Dynamic',200,{kind:'perf',len:.275,rw:.07,nw:.02,hole:[.11,.009],split:true,thick:1.4}),
    P('wtb','WTB','Volt',80,{kind:'perf',len:.265,rw:.071,nw:.018,thick:1.3}),
    P('fabric','Fabric','Scoop',80,{kind:'perf',len:.282,rw:.071,nw:.017}),
    P('brooks','Brooks','B17 (cuoio)',140,{kind:'brooks'})
  ]}
];
const TYPES = ['corsa','gravel','citta'];
const TIRES = { corsa:'strada', gravel:'gravel', citta:'citta' };

function slug(o){
  return (o.brand ? o.brand+' '+o.model : 'base '+o.model).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/\(.*?\)/g,'')
    .replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
}

/* ---------- Primitive ---------- */
const V=(x,y,z=0)=>new THREE.Vector3(x,y,z);
function tube(a,b,r,mat,ax=1){ const d=new THREE.Vector3().subVectors(b,a); const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),r<.003?6:16,1),mat);
  m.position.copy(a).add(b).multiplyScalar(.5); m.quaternion.setFromUnitVectors(V(0,1,0), d.clone().normalize());
  if(ax!==1){ m.scale.x=ax; m.scale.z=1/Math.sqrt(ax); } return m; }
function curve(pts,r,mat,closed=false){ return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts,closed),48,r,10,closed),mat); }
function lerp(a,b,t){ return a.clone().lerp(b,t); }
function attach(g,name,pos){ const o=new THREE.Object3D(); o.name='ATTACH_'+name; o.position.copy(pos); g.add(o); }

function mats(){
  return {
    tire:  new THREE.MeshStandardMaterial({name:'gomma', color:0x1b1b1b, roughness:.9}),
    metal: new THREE.MeshStandardMaterial({name:'metallo', color:0x9a9a9a, metalness:.9, roughness:.25}),
    dark:  new THREE.MeshStandardMaterial({name:'nero_tecnico', color:0x2a2a2a, metalness:.6, roughness:.45}),
    rotor: new THREE.MeshStandardMaterial({name:'disco', color:0xb8b8b8, metalness:.9, roughness:.3, side:THREE.DoubleSide}),
    copper:new THREE.MeshStandardMaterial({name:'rame', color:0xB87333, metalness:.9, roughness:.3}),
    grey:  new THREE.MeshStandardMaterial({name:'grigio_grafica', color:0x9c9c9c, roughness:.5, metalness:.2})
  };
}
const colorMat = (o)=> new THREE.MeshStandardMaterial(Object.assign({name:'COLOR', color:0x8a8a8a, metalness:.3, roughness:.45}, o||{}));

function geom(t){
  if(t==='gravel') return {rear:V(-.52,.345), bb:V(-.08,.28), seat:V(-.2,.8), headT:V(.47,.88), headB:V(.53,.7), front:V(.62,.345), r:.022, post:.13};
  if(t==='citta')  return {rear:V(-.53,.34), bb:V(-.08,.27), seat:V(-.2,.78), headT:V(.45,.92), headB:V(.52,.71), front:V(.63,.34), r:.022, post:.17, step:true};
  return {rear:V(-.5,.34), bb:V(-.08,.27), seat:V(-.21,.84), headT:V(.47,.86), headB:V(.52,.71), front:V(.6,.34), r:.019, post:.12};
}

/* ---------- Telaio (con forcella, reggisella, guarnitura, catena, pedivelle) ---------- */
function buildFrame(type, FO){
  const g=new THREE.Group(), m=mats();
  const F = colorMat(FO.carbon? {metalness:.1, roughness:.22} : {metalness:.45, roughness:.38});
  const ax=FO.aero||1, tf=FO.tube||1, G=geom(type), r=G.r*tf;
  const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();
  const slope=G.step?0:(FO.slope||0);
  const seat=G.bb.clone().addScaledVector(dir, G.seat.distanceTo(G.bb)-slope);
  g.add(tube(G.bb, seat, r, F, ax*.85));
  g.add(tube(G.bb, G.headB, r*1.15, F, ax));
  g.add(tube(G.headB, G.headT, r*1.3, F, Math.max(1,ax*.9)));
  if(G.step) g.add(curve([lerp(G.bb,seat,.3), V(.12,.42), V(.35,.6), lerp(G.headB,G.headT,.35)], r*.95, F));
  else g.add(tube(seat, G.headT, r*.95, F, Math.max(1,ax*.75)));
  const stayT=G.step?.94:(FO.drop||.94);
  [-1,1].forEach(s=>{
    g.add(tube(V(G.bb.x,G.bb.y,s*.02), V(G.rear.x,G.rear.y,s*.06), r*.6, F));
    const sa=lerp(G.bb,seat,stayT);
    g.add(tube(V(sa.x,sa.y,s*.015), V(G.rear.x,G.rear.y,s*.06), r*.5, F, Math.max(1,ax*.7)));
    g.add(curve([V(G.headB.x,G.headB.y,s*.035), V(G.headB.x+.04,(G.headB.y+G.front.y)/2,s*.05), V(G.front.x,G.front.y,s*.05)], r*.6, F));
  });
  const bb=new THREE.Mesh(new THREE.CylinderGeometry(r*1.4,r*1.4,.08,18), F); bb.rotation.x=Math.PI/2; bb.position.copy(G.bb); g.add(bb);
  if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; g.add(f); };
    fender(G.rear,Math.PI*.18,Math.PI*.75); fender(G.front,Math.PI*.08,Math.PI*.7); }
  const top=seat.clone().addScaledVector(dir, G.post+slope);
  g.add(tube(seat, top, r*.7, ax>1.25? F : m.metal, ax>1.25? 1.6 : 1));
  g.add(tube(G.headT, G.headT.clone().add(V(0,.04)), r*1.1, m.dark));
  // trasmissione
  // guarnitura: gruppo CRANKSET che ruota attorno al movimento centrale (asse Z), con i punti dei pedali dentro
  const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.1,.007,8,48), m.dark); ring.position.z=.07; cs.add(ring);
  const ring2=new THREE.Mesh(new THREE.TorusGeometry(.085,.012,6,48), m.dark); ring2.position.z=.068; ring2.scale.z=.25; cs.add(ring2);
  for(let k=0;k<4;k++){ const an=.5+k*Math.PI/2+Math.PI/4; cs.add(tube(V(0,0,.069), V(Math.cos(an)*.088,Math.sin(an)*.088,.069), .006, m.dark, 2)); }
  const cog=new THREE.Mesh(new THREE.CylinderGeometry(.045,.03,.035,24), m.metal); cog.rotation.x=Math.PI/2; cog.position.set(G.rear.x,G.rear.y,.065); g.add(cog);
  const z=.07; g.add(curve([V(G.bb.x,G.bb.y+.1,z),V((G.bb.x+G.rear.x)/2,(G.bb.y+G.rear.y)/2+.07,z),V(G.rear.x,G.rear.y+.045,z),V(G.rear.x-.045,G.rear.y,z),V(G.rear.x,G.rear.y-.045,z),V((G.bb.x+G.rear.x)/2,(G.bb.y+G.rear.y)/2-.07,z),V(G.bb.x,G.bb.y-.1,z),V(G.bb.x+.1,G.bb.y,z)], .004, m.dark, true));
  const a=.5;
  [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([s,ang,side])=>{
    const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, s*.09);
    cs.add(tube(V(0,0,s*.08), end, .009, m.dark, 1.6));
    attach(cs,'pedal_'+side,end);
  });
  attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
  attach(g,'saddle',top.clone().add(V(0,.03)));
  attach(g,'stem',G.headT.clone().add(V(0,.03)));
  return g;
}

/* ---------- Ruota (cerchio, raggi, mozzo, disco) senza gomma ---------- */
function buildWheel(s){
  const g=new THREE.Group(), m=mats(), W=colorMat({metalness:.55, roughness:.3});
  const rimOuter=.318, depth=s.depth/1000, inner=rimOuter-depth, w=s.alu?.02:.026;
  const sh=new THREE.Shape(); sh.absarc(0,0,rimOuter,0,Math.PI*2,false);
  const h=new THREE.Path(); h.absarc(0,0,inner,0,Math.PI*2,true); sh.holes.push(h);
  const rg=new THREE.ExtrudeGeometry(sh,{depth:w,bevelEnabled:true,bevelThickness:.002,bevelSize:.0015,bevelSegments:2,curveSegments:80}); rg.translate(0,0,-w/2);
  g.add(new THREE.Mesh(rg, s.alu? m.metal : W));
  if(s.alu){ [-1,1].forEach(zz=>{ const b=new THREE.Mesh(new THREE.TorusGeometry(inner+depth*.5,.0035,6,80), W); b.position.z=zz*(w/2+.002); g.add(b); }); }
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.1,20), m.metal); hub.rotation.x=Math.PI/2; g.add(hub);
  [-1,1].forEach(zz=>{ const f=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.004,24), m.metal); f.rotation.x=Math.PI/2; f.position.z=zz*.035; g.add(f); });
  const rotor=new THREE.Mesh(new THREE.RingGeometry(.05,.08,48), m.rotor); rotor.position.z=-.05; g.add(rotor);
  for(let i=0;i<s.spokes;i++){ const a=i/s.spokes*Math.PI*2, sd=(i%2?1:-1), off=sd*.25;
    g.add(tube(V(Math.cos(a+off)*.028,Math.sin(a+off)*.028,sd*.035), V(Math.cos(a)*inner,Math.sin(a)*inner,sd*.004), .0016, m.metal)); }
  attach(g,'tire',V(0,0,0));
  return g;
}
/* ---------- Gomma ---------- */
function buildTire(kind){
  const g=new THREE.Group(), m=mats();
  const tr = kind==='gravel'? .022 : kind==='citta'? .019 : .014, R=.34-tr;
  g.add(new THREE.Mesh(new THREE.TorusGeometry(R,tr,14,100), m.tire));
  if(kind==='gravel'){ for(let i=0;i<72;i++){ const a=i/72*Math.PI*2; const k=new THREE.Mesh(new THREE.BoxGeometry(.011,.01,i%2?.036:.026), m.tire);
    k.position.set(Math.cos(a)*(R+tr*.92), Math.sin(a)*(R+tr*.92), 0); k.rotation.z=a; g.add(k);} }
  return g;
}

/* ---------- Manubrio (con attacco), origine = morsetto sul cannotto ---------- */
function buildBar(s){
  const g=new THREE.Group(), m=mats(), B=colorMat({metalness:.3, roughness:.45});
  const kind=s.kind, w=s.w, up=kind==='riser';
  const c = up? V(.03,.05) : V(.1,-.005), bt=.012, o=V(0,0);
  if(kind==='integrated') g.add(tube(o, c, .014, B, 1.8)); else buildStem(g, c);
  const drops=(flare)=>[-1,1].forEach(sd=>{
    const f=flare?[0,.008,.03,.05,.055]:[0,0,.005,.01,.01];
    g.add(curve([V(c.x,c.y,sd*(w+f[0])),V(c.x+.08,c.y-.005,sd*(w+f[1])),V(c.x+.11,c.y-.07,sd*(w+f[2])),V(c.x+.07,c.y-.13,sd*(w+f[3])),V(c.x-.01,c.y-.13,sd*(w+f[4]))], bt, B));
    const hood=new THREE.Mesh(new THREE.BoxGeometry(.055,.035,.026), m.dark); hood.position.set(c.x+.085,c.y+.008,sd*(w+f[1])); g.add(hood);
    g.add(curve([V(c.x+.1,c.y,sd*(w+f[1]+.002)),V(c.x+.115,c.y-.05,sd*(w+f[2])),V(c.x+.1,c.y-.095,sd*(w+f[3]))], .006, m.dark));
  });
  if(kind==='drop'){ g.add(tube(V(c.x,c.y,-w),V(c.x,c.y,w),bt,B)); drops(false); }
  else if(kind==='aero'||kind==='integrated'){ g.add(tube(V(c.x,c.y,-w),V(c.x,c.y,w),bt,B,2.6)); drops(false); }
  else if(kind==='flare'){ g.add(tube(V(c.x,c.y,-w),V(c.x,c.y,w),bt,B)); drops(true); }
  else if(kind==='flat'){ g.add(tube(V(c.x,c.y,-w),V(c.x,c.y,w),bt,B)); [-1,1].forEach(sd=>g.add(tube(V(c.x,c.y,sd*(w-.09)),V(c.x,c.y,sd*(w+.005)),bt*1.6,m.tire))); }
  else { g.add(curve([V(c.x-.14,c.y+.02,-w),V(c.x-.03,c.y+.01,-w*.55),V(c.x,c.y,0),V(c.x-.03,c.y+.01,w*.55),V(c.x-.14,c.y+.02,w)],bt,B));
    [-1,1].forEach(sd=>g.add(tube(V(c.x-.1,c.y+.018,sd*(w-.06)),V(c.x-.15,c.y+.02,sd*(w+.01)),bt*1.6,m.tire))); }
  return g;
}

/* Attacco a morsetto per le pieghe senza attacco integrato; origine = centro del morsetto sul cannotto, 30 mm sopra lo sterzo.
   Misure tipiche: pacco 40 mm sul cannotto 28,6, frontalino a 4 viti largo 42 mm, spessore da 10 mm sotto. */
function buildStem(g, c, rc=.0159, o={}){
  const m=mats(), M=m.dark, a=(o.tilt||17.5)*Math.PI/180, H=o.h||.04, R=.0195, W=o.w||.042;
  const S=V(-.03*Math.tan(a),0), d=new THREE.Vector3().subVectors(c,S).normalize(), n=V(-d.y,d.x);
  // parti allineate al cannotto (inclinato come lo sterzo): y locale = asse, x locale = avanti
  const k=new THREE.Group(); k.position.copy(S); k.rotation.z=a; g.add(k);
  const add=(geo,mat,x,y,z,grp=k)=>{ const e=new THREE.Mesh(geo,mat); e.position.set(x,y,z); grp.add(e); return e; };
  const cyl=(r1,r2,h,seg=32)=>new THREE.CylinderGeometry(r1,r2,h,seg);
  add(cyl(R,R,H),M,0,0,0);                                            // morsetto
  add(cyl(.0172,.0186,.004),M,0,H/2+.002,0);                          // tappo della serie sterzo
  add(cyl(.0045,.0045,.0015,12),m.metal,0,H/2+.0045,0);
  add(cyl(.0143,.0143,.012,24),M,0,-H/2-.004,0);                      // cannotto a vista nella fessura
  add(cyl(.0176,.0176,.0135),M,0,-H/2-.0018-.0068,0);                 // spessore da 10 mm, entra nello sterzo
  [-1,1].forEach(sz=>add(new THREE.BoxGeometry(.011,H*.94,.0055),M,-R+.002-.0055,0,sz*.0035));   // orecchie dietro con la fessura
  [-.0105,.0105].forEach(y=>{ const b=add(cyl(.0042,.0042,.004,14),m.metal,-R-.0035,y,.0075); b.rotation.x=Math.PI/2;
    const t=add(cyl(.0025,.0025,.002,10),m.metal,-R-.0035,y,-.0065); t.rotation.x=Math.PI/2; });
  // corpo: sezione a rettangolo arrotondato, più alto sul cannotto e rastremato verso la piega
  const a0=S.clone().addScaledVector(d,R*.3), a1=c.clone().addScaledVector(d,-rc*.4), NS=10, NP=36, pos=[], idx=[];
  const h0=o.bh||.036, h1=o.bh1||.03, w0=o.bw||.028, w1=o.bw1||.026;
  for(let i=0;i<=NS;i++){ const t=i/NS, q=lerp(a0,a1,t), hh=(h0+(h1-h0)*t)/2, ww=(w0+(w1-w0)*t)/2;
    for(let j=0;j<NP;j++){ const th=j/NP*Math.PI*2, cs=Math.cos(th), sn=Math.sin(th);
      const y=Math.sign(cs)*Math.pow(Math.abs(cs),.5)*hh, z=Math.sign(sn)*Math.pow(Math.abs(sn),.5)*ww;
      pos.push(q.x+n.x*y, q.y+n.y*y, z); } }
  for(let i=0;i<NS;i++) for(let j=0;j<NP;j++){ const A=i*NP+j, B=i*NP+(j+1)%NP, C=A+NP, D=B+NP; idx.push(A,C,B, B,C,D); }
  const bg=new THREE.BufferGeometry(); bg.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); bg.setIndex(idx); bg.computeVertexNormals();
  g.add(new THREE.Mesh(bg,M));
  // morsetto della piega: metà dietro nel corpo, frontalino davanti con 4 viti, orecchie sopra e sotto
  const f=new THREE.Group(); f.position.copy(c); f.rotation.z=Math.atan2(d.y,d.x); g.add(f);
  const ring=(r,t0,tl,w)=>{ const e=add(new THREE.CylinderGeometry(r,r,w,40,1,false,t0,tl),M,0,0,0,f); e.rotation.x=Math.PI/2; };
  ring(rc+.0035,Math.PI,Math.PI,W); ring(rc+.0042,0,Math.PI,W-.003);
  [-1,1].forEach(sy=>{ const yy=sy*(rc+.0028);
    add(new THREE.BoxGeometry(.0085,.0075,W),M,-.0046,yy,0,f);                  // orecchia del corpo
    add(new THREE.BoxGeometry(.0085,.0075,W-.003),M,.0047,yy,0,f);              // orecchia del frontalino (1 mm di fessura)
    [-1,1].forEach(sz=>{ const b=add(cyl(.0031,.0031,.003,12),m.metal,.0103,yy,sz*(W/2-.0075),f); b.rotation.z=Math.PI/2; }); });
  return g;
}

/* ---------- Pedale destro, origine = foro filettato della pedivella ---------- */
function buildPedal(P){
  const g=new THREE.Group(), m=mats(), M=colorMat({metalness:.5, roughness:.4}), s=1, zc=.055;
  const axle=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.06,12), m.metal); axle.rotation.x=Math.PI/2; axle.position.z=.03; g.add(axle);
  if(P.kind==='flat'){
    const pw=.1*(P.w||1);
    const body=new THREE.Mesh(new THREE.BoxGeometry(pw,.018,.095), M); body.position.z=zc; g.add(body);
    const hole=new THREE.Mesh(new THREE.BoxGeometry(pw*.55,.012,.05), m.dark); hole.position.z=zc; g.add(hole);
    for(let i=0;i<10;i++){ const pin=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.028,6), m.metal); pin.position.set((i%5-2)*pw*.22,0,zc+(i<5?-.04:.04)); g.add(pin); }
  } else if(P.kind==='speedplay'){
    const d=new THREE.Mesh(new THREE.CylinderGeometry(.033,.033,.016,32), M); d.position.z=zc; g.add(d);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.02,20), m.metal); cap.position.z=zc; g.add(cap);
  } else if(P.kind==='spd'){
    const cage=new THREE.Mesh(new THREE.TorusGeometry(.03,.004,6,28), M); cage.rotation.x=Math.PI/2; cage.scale.set(1.35,1,1); cage.position.z=zc; g.add(cage);
    const core=new THREE.Mesh(new THREE.BoxGeometry(.03,.02,.05), m.metal); core.position.z=zc; g.add(core);
    const wing=new THREE.Mesh(new THREE.BoxGeometry(.08,.005,.012), M); wing.position.z=zc; wing.rotation.y=Math.PI/2; g.add(wing);
  } else {
    const sh=new THREE.Shape(); sh.moveTo(-.04,-.032); sh.lineTo(.035,-.022); sh.quadraticCurveTo(.05,0,.035,.022); sh.lineTo(-.04,.032); sh.quadraticCurveTo(-.048,0,-.04,-.032);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelThickness:.003,bevelSize:.003,bevelSegments:2}); geo.rotateX(-Math.PI/2); geo.translate(0,-.007,zc);
    g.add(new THREE.Mesh(geo,M));
    const bind=new THREE.Mesh(new THREE.BoxGeometry(.018,.012,.05), m.metal); bind.position.set(-.036,.008,zc); g.add(bind);
    if(P.blade){ const bl=new THREE.Mesh(new THREE.BoxGeometry(.004,.01,.045), m.dark); bl.position.set(-.046,.004,zc); g.add(bl); }
    if(P.kind==='power'){ const pod=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.028,16), m.dark); pod.rotation.x=Math.PI/2; pod.position.set(0,0,.015); g.add(pod);
      const led=new THREE.Mesh(new THREE.SphereGeometry(.003,8,8), new THREE.MeshStandardMaterial({name:'led', color:0x4fd16b, emissive:0x4fd16b})); led.position.set(.012,.006,.015); g.add(led); }
  }
  attach(g,'cleat',V(0,.012,zc));
  return g;
}

/* ---------- Sellino, origine = centro del morsetto del reggisella ---------- */
function saddleShape(S){
  const L=S.len, nx=L/2, N=18, short=L<.255, a=short?.12:.22, b=short?.55:.7;
  const ss=t=>{ if(t<=a) return 0; if(t>=b) return 1; const u=(t-a)/(b-a); return u*u*(3-2*u); };
  const hw=t=>{ let w=S.nw+(S.rw-S.nw)*ss(t); if(t<.06) w*=Math.sqrt(Math.max(.05,t/.06)); if(t>.88){ const k=(t-.88)/.12; w*=Math.sqrt(Math.max(0,1-k*k*.8)); } return w; };
  const right=[]; for(let i=1;i<=N;i++){ const t=i/N; right.push(new THREE.Vector2(nx-t*L, hw(t))); }
  const pts=right.concat([new THREE.Vector2(nx-L-.002,0)]).concat(right.slice().reverse().map(p=>new THREE.Vector2(p.x,-p.y))).concat([new THREE.Vector2(nx,0)]);
  const sh=new THREE.Shape(); sh.moveTo(nx,0); sh.splineThru(pts); return sh;
}
function bend(geo,lift){ const p=geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i,p.getY(i)+lift(p.getX(i),p.getZ(i))); geo.computeVertexNormals(); }
function rails(g,L,mat,m){
  [-1,1].forEach(s=>g.add(curve([V(L/2-.025,-.002,s*.02),V(.05,-.028,s*.024),V(-.05,-.03,s*.026),V(-L/2+.03,-.004,s*.03)],.0035,mat)));
  const cl=new THREE.Mesh(new THREE.BoxGeometry(.045,.018,.062), m.metal); cl.position.set(0,-.032,0); g.add(cl);
}
function buildSaddle(S){
  const g=new THREE.Group(), m=mats();
  if(S.kind==='basic'){
    const C=colorMat({metalness:.05, roughness:.65}), sc=S.sc;
    const body=new THREE.Mesh(new THREE.SphereGeometry(1,32,16), C); body.scale.set(...sc); g.add(body);
    const nose=new THREE.Mesh(new THREE.SphereGeometry(1,24,12), C); nose.scale.set(.08,sc[1]*.85,sc[2]*.45); nose.position.x=.1; g.add(nose);
    if(S.springs) [-1,1].forEach(s=>{ const sp=new THREE.Mesh(new THREE.TorusGeometry(.014,.004,8,16), m.metal); sp.position.set(-.06,-.035,s*.05); sp.rotation.y=Math.PI/2; g.add(sp); });
    rails(g,.24,m.metal,m);
  } else if(S.kind==='brooks'){
    const C=colorMat({metalness:0, roughness:.45}), Sb={len:.275,rw:.085,nw:.028}, L=Sb.len, nx=L/2;
    const geo=new THREE.ExtrudeGeometry(saddleShape(Sb),{depth:.016,bevelEnabled:true,bevelThickness:.004,bevelSize:.004,bevelSegments:3,curveSegments:10}); geo.rotateX(-Math.PI/2);
    const lift=(x,z)=> -1.1*z*z + (x<-L/2+.05?(-L/2+.05-x)*.25:0) - (x>.06?(x-.06)*.08:0); bend(geo,lift);
    g.add(new THREE.Mesh(geo,C));
    for(let k=-2;k<=2;k++){ const x=-L/2+.014+Math.abs(k)*.006, z=k*.02; const rv=new THREE.Mesh(new THREE.SphereGeometry(.0045,12,8), m.copper); rv.position.set(x,.02+lift(x,z),z); rv.scale.y=.5; g.add(rv); }
    const nr=new THREE.Mesh(new THREE.SphereGeometry(.004,12,8), m.copper); nr.position.set(nx-.012,.02+lift(nx-.012,0),0); nr.scale.y=.5; g.add(nr);
    g.add(curve([V(-L/2+.02,-.004,-.07),V(-L/2+.005,-.012,0),V(-L/2+.02,-.004,.07)],.004,m.metal));
    rails(g,L,m.metal,m);
  } else {
    const C=colorMat({metalness:.05, roughness:.65}), L=S.len, nx=L/2, sh=saddleShape(S);
    if(S.hole){ const cx=S.split? nx-S.hole[0]-.018 : -.005; const h=new THREE.Path(); h.absellipse(cx,0,S.hole[0],S.hole[1],0,Math.PI*2,true); sh.holes.push(h); }
    const d=.012*(S.thick||1), bt=.006;
    const geo=new THREE.ExtrudeGeometry(sh,{depth:d,bevelEnabled:true,bevelThickness:bt,bevelSize:.005,bevelSegments:3,curveSegments:10}); geo.rotateX(-Math.PI/2);
    const lift=(x,z)=> -2.2*z*z - (x>.04?(x-.04)*.12:0) + (x<-L/2+.04?(-L/2+.04-x)*.35:0); bend(geo,lift);
    g.add(new THREE.Mesh(geo,C));
    if(S.stripe){ const sp=[]; for(let k=0;k<=12;k++){ const t=k/12, x=-.03+t*.13, z=-(.052-t*.036); sp.push(V(x,d+bt+lift(x,z)+.0008,z)); }
      const band=curve(sp,.0024,m.grey); band.scale.y=.35; g.add(band); }
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.012,20), m.dark); cap.rotation.z=Math.PI/2; cap.position.set(nx+.003,.008+lift(nx,0),0); g.add(cap);
    rails(g,L,m.dark,m);
  }
  return g;
}

/* Guarnitura 2x con pedivelle, cassetta e catena, per i telai venduti senza (cs = gruppo CRANKSET sul movimento) */
function stdDrivetrain(g, cs, bb, rear, m, ang=.5){
  [[.1,.006,.07],[.076,.005,.063]].forEach(([R,t,z])=>{ const r=new THREE.Mesh(new THREE.TorusGeometry(R,t,8,64), m.dark); r.position.z=z; cs.add(r); });
  for(let k=0;k<4;k++){ const an=ang+k*Math.PI/2+Math.PI/4; cs.add(tube(V(0,0,.068), V(Math.cos(an)*.094,Math.sin(an)*.094,.068), .006, m.dark, 2)); }
  cs.add(tube(V(0,0,-.08), V(0,0,.08), .011, m.metal));
  [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([s,a,side])=>{ const end=V(Math.cos(a)*.17, Math.sin(a)*.17, s*.09);
    cs.add(tube(V(0,0,s*.08), end, .009, m.dark, 1.6)); attach(cs,'pedal_'+side,end); });
  const cog=new THREE.Mesh(new THREE.CylinderGeometry(.045,.028,.035,24), m.metal); cog.rotation.x=Math.PI/2; cog.position.set(rear.x,rear.y,.065); g.add(cog);
  const z=.07; g.add(curve([V(bb.x,bb.y+.1,z),V((bb.x+rear.x)/2,(bb.y+rear.y)/2+.07,z),V(rear.x,rear.y+.045,z),V(rear.x-.045,rear.y,z),V(rear.x,rear.y-.045,z),V((bb.x+rear.x)/2,(bb.y+rear.y)/2-.07,z),V(bb.x,bb.y-.1,z),V(bb.x+.1,bb.y,z)], .004, m.dark, true));
}

/* ---------- Esportazione ---------- */
function toGLB(obj){
  mergeParts(obj);   // un pezzo per materiale (tools/unisci.js)
  return new Promise((res,rej)=>{
    new THREE.GLTFExporter().parse(obj, buf=>{
      const u8=new Uint8Array(buf); let s=''; for(let i=0;i<u8.length;i+=0x8000) s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));
      res(btoa(s));
    }, {binary:true});
  });
}
/* Scrive i modelli nella struttura models/<componente>/<modello>/3d/ e, se manca, il file info.yml */
const COLORI = ['Nero','Bianco','Grigio','Rosso','Blu','Verde bosco','Legno','Sabbia'];
function infoYml(o){
  const marca = o.brand || 'Base', modello = o.model.replace(/\s*\(base\)\s*/,'').trim();
  return `marca: "${marca}"\nmodello: "${modello}"\nprezzo: ${o.price}\ncolori:\n` + COLORI.map(c=>'  - '+c).join('\n') + '\n' + (o.s.tread ? 'gomma: gravel\n' : '');
}
/* Modelli su misura: tools/custom/<cartella>/<modello>.js registra CUSTOM['<cartella>/<modello>'] = { build(type) }.
   Se esiste, sostituisce il costruttore generico (per i telai build riceve 'corsa' | 'gravel' | 'citta'). */
const CUSTOM = window.CUSTOM || (window.CUSTOM = {});
function buildPart(part, o, t){
  const c = CUSTOM[part.folder+'/'+slug(o)];
  if(c) return c.build(t, o.s);
  if(part.key==='frame') return buildFrame(t, o.s);
  return part.key==='bar'? buildBar(o.s) : part.key==='pedals'? buildPedal(o.s) : part.key==='wheels'? buildWheel(o.s) : buildSaddle(o.s);
}
// only = '<cartella>/<modello>' per rigenerare un solo prodotto (niente info.yml né gomme)
async function exportAll(only){
  const out=[];
  const push=async(path,obj,name)=>{ obj.name=name; out.push({path, b64: await toGLB(obj)}); };
  for(const part of CATALOG){
    for(const o of part.options){
      const dir=part.folder+'/'+slug(o);
      if(only && only!==dir) continue;
      if(!only){ out.push({path:dir+'/info.yml', text:infoYml(o), onlyIfMissing:true});
        out.push({path:dir+'/foto/originali/.gitkeep', text:'', onlyIfMissing:true}); }
      if(part.key==='frame'){ for(const t of TYPES) await push(dir+'/3d/'+t+'.glb', buildPart(part,o,t), o.name+' ('+t+')'); }
      else await push(dir+'/3d/modello.glb', buildPart(part,o), o.name);
    }
  }
  if(!only) for(const k of ['strada','gravel','citta']) await push('gomme/'+k+'/3d/modello.glb', buildTire(k), 'Gomma '+k);
  return out;
}
