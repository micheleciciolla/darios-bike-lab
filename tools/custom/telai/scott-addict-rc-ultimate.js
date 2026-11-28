/* Scott Addict RC Ultimate: monoscocca in carbonio, sezioni ellittiche schiacciate e raccordi ampi ai nodi.
   Foderi verticali ribassati e sottili, foderi bassi alti, reggisella aero a D, forcella aero dritta, cono integrato. */
(function(){
  const Z = V(0,0,1), X = V(1,0,0), Y = V(0,1,0);
  const D2R = Math.PI/180;
  const se = (c,n)=>Math.sign(c)*Math.pow(Math.abs(c), 2/n);   // superellisse

  // profilo a chiavi [t, mezza profondita lato ref, lato opposto, mezza larghezza]; nf/nb esponenti dei due lati
  function keys(K, nf=2.4, nb){ nb = nb||nf;
    return t=>{ let i=0; while(i<K.length-2 && t>K[i+1][0]) i++;
      const a=K[i], b=K[i+1]; let u=Math.min(1,Math.max(0,(t-a[0])/(b[0]-a[0]))); u=u*u*(3-2*u);
      const L=j=>a[j]+(b[j]-a[j])*u; return {f:L(1), b:L(2), w:L(3), nf, nb}; }; }

  // tubo a sezione variabile lungo una curva; il lato "f" e quello verso ref
  function sweep(pts, prof, mat, o={}){
    const seg=o.seg||36, rad=o.rad||22, ref=o.ref||X, S=o.side||Z;
    const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal');
    const pos=[], idx=[], rings=[];
    for(let i=0;i<=seg;i++){
      const t=i/seg, P=cv.getPointAt(t), T=cv.getTangentAt(t);
      const N=new THREE.Vector3().crossVectors(S,T).normalize(); if(N.dot(ref)<0) N.negate();
      const B=new THREE.Vector3().crossVectors(T,N), p=prof(t), ring=[];
      for(let j=0;j<rad;j++){ const a=j/rad*Math.PI*2, c=Math.cos(a), s=Math.sin(a);
        const dn = c>=0 ? p.f*se(c,p.nf) : p.b*se(c,p.nb), db = p.w*se(s, c>=0? p.nf : p.nb);
        ring.push(pos.length/3); pos.push(P.x+N.x*dn+B.x*db, P.y+N.y*dn+B.y*db, P.z+N.z*dn+B.z*db); }
      rings.push({ring, P});
    }
    for(let i=0;i<seg;i++) for(let j=0;j<rad;j++){
      const a=rings[i].ring[j], b=rings[i].ring[(j+1)%rad], c=rings[i+1].ring[j], d=rings[i+1].ring[(j+1)%rad];
      idx.push(a,b,c, b,d,c); }
    [[0,-1],[seg,1]].forEach(([i,dir])=>{ const r=rings[i], c0=pos.length/3; pos.push(r.P.x,r.P.y,r.P.z);
      const base=pos.length/3; r.ring.forEach(k=>pos.push(pos[k*3],pos[k*3+1],pos[k*3+2]));
      for(let j=0;j<rad;j++){ const a=base+j, b=base+(j+1)%rad; if(dir<0) idx.push(c0,b,a); else idx.push(c0,a,b); } });
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3));
    geo.setIndex(idx); geo.computeVertexNormals(); return new THREE.Mesh(geo, mat);
  }

  // lastra estrusa lungo Z da z0 a z1, con spigoli arrotondati
  function slab(shape, z0, z1, mat, bev){
    const d=z1-z0, bt=Math.min(bev, d*.45);
    const geo=new THREE.ExtrudeGeometry(shape,{depth:d-2*bt, bevelEnabled:true, bevelThickness:bt, bevelSize:bt*.8,
      bevelOffset:-bt*.8, bevelSegments:4, curveSegments:14, steps:1});
    geo.translate(0,0,z0+bt); geo.deleteAttribute('uv');
    return new THREE.Mesh(THREE.BufferGeometryUtils ? THREE.BufferGeometryUtils.mergeVertices(geo,1e-5) : geo, mat);
  }

  /* raccordo nell'angolo interno fra due tubi che partono da P lungo u1 e u2 (2D): un tubo che segue l'arco,
     h1/h2 e w1/w2 = mezze profondita verso l'angolo e mezze larghezze dei tubi, R = raggio */
  function fillet(P, u1, h1, w1, u2, h2, w2, R, mat){
    const n1=u2.clone().addScaledVector(u1,-u2.dot(u1)).normalize(), n2=u1.clone().addScaledVector(u2,-u1.dot(u2)).normalize();
    const fr=.8*Math.min(h1,h2), corner=(k1,k2)=>{ const r=n1.clone().multiplyScalar(k1).sub(n2.clone().multiplyScalar(k2));
      const det=-u1.x*u2.y+u1.y*u2.x, a=(r.x*u2.y-r.y*u2.x)/det; return P.clone().addScaledVector(n1,k1).addScaledVector(u1,a); };
    const C=corner(h1-fr,h2-fr), Rp=Math.max(.01,R-fr*.5), T1=C.clone().addScaledVector(u1,Rp), T2=C.clone().addScaledVector(u2,Rp);
    const pts=[C.clone().addScaledVector(u1,Rp+.012)];
    for(let i=0;i<=8;i++){ const t=i/8, q=(1-t)*(1-t), r=2*t*(1-t), w=t*t;
      pts.push(V(T1.x*q+C.x*r+T2.x*w, T1.y*q+C.y*r+T2.y*w)); }
    pts.push(C.clone().addScaledVector(u2,Rp+.012));
    const br=fr;
    return sweep(pts, t=>({f:fr, b:br, w:.8*(w1+(w2-w1)*t), nf:2.2, nb:2.2}), mat, {ref:u1.clone().add(u2).normalize(), seg:40, rad:18});
  }
  // contorno chiuso morbido attorno a un centro, raggio in funzione dell'angolo
  function blob(c, rf, n=40){ const sh=new THREE.Shape(), pts=[];
    for(let i=0;i<n;i++){ const a=i/n*Math.PI*2, r=rf(a); pts.push(new THREE.Vector2(c.x+Math.cos(a)*r, c.y+Math.sin(a)*r)); }
    sh.moveTo(pts[0].x,pts[0].y); pts.slice(1).forEach(q=>sh.lineTo(q.x,q.y)); sh.lineTo(pts[0].x,pts[0].y); return sh; }
  const bump=(a,a0,wd)=>{ let d=Math.atan2(Math.sin(a-a0),Math.cos(a-a0)); return Math.exp(-d*d/(2*wd*wd)); };
  const dir2=(a,b)=>V(b.x-a.x,b.y-a.y).normalize();

  CUSTOM['telai/scott-addict-rc-ultimate'] = {
    build(type, s){
      const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
      const add=o=>{ g.add(o); return o; };

      /* ---- linee guida ---- */
      // tubo sella 3,5 gradi piu inclinato del generico, passa sempre per il movimento centrale
      const sa0=Math.atan2(G.seat.y-G.bb.y, G.bb.x-G.seat.x), sa=sa0-3.5*D2R, st=V(-Math.cos(sa),Math.sin(sa));
      const onSeat=y=>G.bb.clone().addScaledVector(st,(y-G.bb.y)/st.y);
      const topY=G.seat.y+G.post*st.y+.025;            // testa del reggisella
      const yTT=Math.min(G.headT.y-.105, topY-.2);      // nodo orizzontale/sella, ribassato
      const sJ=onSeat(yTT), mastTop=onSeat(yTT+.03), postTop=onSeat(topY);
      // sterzo 73,5 gradi; la testa (attacco manubrio) resta su geom
      const hd=V(Math.cos(73.5*D2R),-Math.sin(73.5*D2R));
      const fw=V(Math.sin(73.5*D2R),Math.cos(73.5*D2R));   // normale avanti all'asse sterzo
      const Lh=G.headT.distanceTo(G.headB)-.003, onHead=d=>G.headT.clone().addScaledVector(hd,d);
      const hJ=onHead(.04), dJ=onHead(Lh-.045);
      const tt=dir2(sJ,hJ), dt=dir2(dJ,G.bb);

      /* ---- tubo sterzo rastremato che si allarga nella testa forcella + cono integrato ---- */
      add(sweep([onHead(.022), onHead(Lh*.5), onHead(Lh), onHead(Lh+.032)],
        keys([[0,.031,.03,.023],[.35,.033,.033,.026],[.78,.036,.036,.031],[.88,.035,.036,.033],[1,.031,.032,.034]],2.6), F, {ref:fw, seg:30}));
      add(sweep([onHead(.03), onHead(.0), G.headT.clone().add(V(0,.017))], keys([[0,.031,.03,.023],[.45,.027,.026,.021],[1,.019,.019,.019]],2.4), m.dark, {ref:fw, seg:12}));
      add(tube(G.headT.clone().add(V(0,.014)), G.headT.clone().add(V(0,.05)), .017, m.dark));   // morsetto attacco
      add(tube(G.headT.clone().add(V(0,.05)), G.headT.clone().add(V(0,.054)), .013, m.dark));

      /* ---- orizzontale: sale verso lo sterzo, schiacciato 32 x 28 mm ---- */
      add(sweep([sJ, lerp(sJ,hJ,.5).add(V(0,.002)), hJ.clone().addScaledVector(tt,.008)], keys([[0,.018,.02,.016],[.12,.016,.016,.014],[.78,.016,.016,.014],[1,.017,.03,.02]],2.6), F, {ref:Y}));

      /* ---- obliquo alto e largo, rinforzo allo sterzo, scatolato al movimento ---- */
      add(sweep([dJ, lerp(dJ,G.bb,.5), G.bb.clone().addScaledVector(dt,-.01)],
        keys([[0,.052,.044,.031],[.16,.034,.032,.028],[.6,.032,.032,.027],[.9,.034,.034,.034],[1,.034,.036,.037]],2.7), F, {ref:Y}));

      /* ---- tubo sella con bordo posteriore che segue la ruota, piantone corto ---- */
      add(sweep([G.bb, G.bb.clone().addScaledVector(st,.1).add(V(.007,0)), G.bb.clone().addScaledVector(st,.28).add(V(.005,0)), onSeat(yTT-.06), mastTop],
        keys([[0,.03,.024,.032],[.15,.022,.012,.022],[.45,.02,.018,.019],[.85,.02,.02,.018],[1,.02,.02,.018]],2.5), F, {ref:X}));

      /* ---- reggisella aero a D, 35 x 20 mm ---- */
      add(sweep([onSeat(yTT-.02), postTop], keys([[0,.0175,.0175,.01],[1,.0175,.0175,.01]],2,5), m.dark, {ref:X, seg:4, rad:20}));
      const head=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.034,16), m.dark); head.rotation.x=Math.PI/2; head.position.copy(postTop).add(V(-.002,.012)); g.add(head);
      add(tube(postTop.clone().add(V(-.004,-.004)), postTop.clone().add(V(.004,.018)), .009, m.dark, 1.4));

      /* ---- raccordi ai nodi ---- */
      add(fillet(hJ, tt.clone().negate(), .02, .018, hd, .03, .023, .045, F));            // orizzontale / sterzo
      add(fillet(dJ, dt, .045, .03, hd.clone().negate(), .03, .026, .06, F));            // obliquo / sterzo
      add(fillet(sJ, st.clone().negate(), .02, .018, tt, .018, .015, .035, F));           // orizzontale / sella
      add(fillet(G.bb, st, .022, .03, dt, .034, .035, .04, F));                              // sella / obliquo

      /* ---- scatola del movimento centrale (BB86) ---- */
      add(sweep([V(G.bb.x,G.bb.y,-.042), V(G.bb.x,G.bb.y,.042)], keys([[0,.029,.032,.031],[.5,.031,.034,.034],[1,.029,.032,.031]],3.2), F, {ref:Y, side:X, seg:8, rad:28}));
      const sh=new THREE.Mesh(new THREE.CylinderGeometry(.0215,.0215,.088,24), m.dark); sh.rotation.x=Math.PI/2; sh.position.copy(G.bb); g.add(sh);

      /* ---- carro: foderi bassi alti e asimmetrici, verticali ribassati e sottili, forcellini piatti ---- */
      const yStay=G.bb.y+(yTT-G.bb.y)*.78, sS=onSeat(yStay), rr=G.rear;
      [-1,1].forEach(sd=>{
        const big = sd>0 ? 1 : .85;
        add(sweep([V(G.bb.x-.02,G.bb.y+.004,sd*.026), V((G.bb.x+rr.x)/2,(G.bb.y+rr.y)/2-.004,sd*.052), V(rr.x+.012,rr.y+.004,sd*.068)],
          keys([[0,.017*big,.016*big,.0105],[.45,.012,.011,.0085],[1,.0078,.0072,.0065]],2.4), F, {ref:Y, seg:24, rad:16}));
        add(sweep([V(sS.x+.004,sS.y,sd*.016), V(lerp(sS,rr,.5).x,lerp(sS,rr,.5).y,sd*.045), V(rr.x+.01,rr.y+.018,sd*.068)],
          keys([[0,.0095,.0095,.007],[.4,.008,.008,.0065],[1,.0068,.0068,.006]],2.3), F, {ref:Y, seg:24, rad:14}));
        const aSS=Math.atan2(sS.y-rr.y,sS.x-rr.x), aC=Math.atan2(G.bb.y-rr.y,G.bb.x-rr.x);
        add(slab(blob(rr, a=>.016+.022*bump(a,aSS,.28)+.024*bump(a,aC,.28)+.006*bump(a,-Math.PI*.6,.5)), sd>0?.064:-.073, sd>0?.073:-.064, F, .0025));
        add(tube(V(rr.x,rr.y,sd*.073), V(rr.x,rr.y,sd*.079), .0085, m.dark));
      });
      // forcellino del cambio
      const hg=new THREE.Shape(); hg.moveTo(rr.x+.006,rr.y+.004); hg.lineTo(rr.x+.004,rr.y-.012); hg.lineTo(rr.x-.004,rr.y-.042);
      hg.lineTo(rr.x-.016,rr.y-.04); hg.lineTo(rr.x-.012,rr.y-.004); hg.lineTo(rr.x+.006,rr.y+.004);
      add(slab(hg,.073,.078,m.dark,.0012));

      /* ---- forcella: testa a filo dello sterzo, foderi aero dritti 58 -> 18 mm ---- */
      const crownB=onHead(Lh-.005).addScaledVector(fw,-.004), fr=G.front;
      [-1,1].forEach(sd=>{
        add(sweep([V(crownB.x,crownB.y,sd*.02), V(lerp(crownB,fr,.12).x,lerp(crownB,fr,.12).y,sd*.032), V(lerp(crownB,fr,.55).x,lerp(crownB,fr,.55).y,sd*.053), V(fr.x,fr.y+.004,sd*.058)],
          keys([[0,.032,.033,.015],[.1,.029,.034,.014],[.25,.022,.032,.0125],[.55,.013,.022,.0105],[1,.007,.011,.0085]],2.2,1.7), F, {ref:fw, seg:28, rad:18}));
        add(slab(blob(fr, a=>.013+.012*bump(a,Math.atan2(crownB.y-fr.y,crownB.x-fr.x),.4)), sd>0?.054:-.062, sd>0?.062:-.054, F, .002));
        add(tube(V(fr.x,fr.y,sd*.062), V(fr.x,fr.y,sd*.066), .008, m.dark));
      });

      /* ---- portaborraccia: piccoli inserti ---- */
      [.42,.56].forEach(t=>{ const p=lerp(G.bb,dJ,t), up=V(-dt.y,dt.x); if(up.y<0) up.negate(); add(tube(p.clone().addScaledVector(up,.027), p.clone().addScaledVector(up,.032), .0035, m.dark)); });
      const sf=V(st.y,-st.x); [.3,.42].forEach(t=>{ const p=lerp(G.bb,sJ,t); add(tube(p.clone().addScaledVector(sf,.017), p.clone().addScaledVector(sf,.022), .0035, m.dark)); });

      /* ---- trasmissione minima: guarnitura (CRANKSET), catena, pacco pignoni ---- */
      const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.104,.004,6,64), m.dark); ring.position.z=.048; ring.scale.z=.8; cs.add(ring);
      const ring2=new THREE.Mesh(new THREE.TorusGeometry(.072,.004,6,48), m.dark); ring2.position.z=.041; ring2.scale.z=.8; cs.add(ring2);
      for(let k=0;k<4;k++){ const an=.5+k*Math.PI/2+Math.PI/4; cs.add(tube(V(0,0,.05), V(Math.cos(an)*.1,Math.sin(an)*.1,.048), .0055, m.dark, 2)); }
      const hub=new THREE.Mesh(new THREE.CylinderGeometry(.024,.024,.012,24), m.dark); hub.rotation.x=Math.PI/2; hub.position.z=.054; cs.add(hub);
      const cog=new THREE.Mesh(new THREE.CylinderGeometry(.044,.024,.034,24), m.metal); cog.rotation.x=Math.PI/2; cog.position.set(rr.x,rr.y,.042); g.add(cog);
      const z=.048, bb=G.bb;
      add(curve([V(bb.x,bb.y+.105,z),V((bb.x+rr.x)/2,(bb.y+rr.y)/2+.073,z),V(rr.x,rr.y+.043,z),V(rr.x-.043,rr.y,z),V(rr.x,rr.y-.043,z),
        V((bb.x+rr.x)/2,(bb.y+rr.y)/2-.072,z),V(bb.x,bb.y-.105,z),V(bb.x+.105,bb.y,z)], .003, m.dark, true));
      const a=.5;
      [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>{
        const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, sd*.09);
                cs.add(tube(V(0,0,sd*.08), end, .0075, m.dark, 1.7));
        attach(cs,'pedal_'+side,end);
      });
      const ax=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.14,16), m.dark); ax.rotation.x=Math.PI/2; cs.add(ax);

      attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
      attach(g,'saddle',postTop.clone().add(V(0,.03)));
      attach(g,'stem',G.headT.clone().add(V(0,.03)));
      return g;
    }
  };
})();
