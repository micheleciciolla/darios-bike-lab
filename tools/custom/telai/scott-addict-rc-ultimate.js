/* Scott Addict RC Ultimate: monoscocca in carbonio, orizzontale inclinato, obliquo aero a profondita costante,
   mento che si fonde nella forcella, foderi bassi dritti e alti, verticali ribassati, reggisella a D, copertura sterzo conica. */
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
      // tubo sella circa 72-73 gradi, passa sempre per il movimento centrale
      const sa0=Math.atan2(G.seat.y-G.bb.y, G.bb.x-G.seat.x), sa=sa0-4.8*D2R, st=V(-Math.cos(sa),Math.sin(sa));
      const onSeat=y=>G.bb.clone().addScaledVector(st,(y-G.bb.y)/st.y);
      const topY=G.seat.y+G.post*st.y+.025;            // testa del reggisella
      // sterzo 73,5 gradi poco arretrato: l'attacco manubrio resta su geom, solo un labbro corto della copertura
      const hA=73.5*D2R, sinA=Math.sin(hA), hd=V(Math.cos(hA),-sinA), fw=V(sinA,Math.cos(hA));
      const back=.034, Q=V(G.headT.x-back,G.headT.y), onHead=d=>Q.clone().addScaledVector(hd,d), dAt=y=>(Q.y-y)/sinA;
      const capTop=G.headT.y+.008, htTop=capTop-.072, htBot=htTop-.118;   // copertura conica 72 mm, sterzo corto
      const dT=dAt(htTop), dB=dAt(htBot), dC=dAt(capTop);
      const hJ=onHead(dT+.021), dJ=onHead(dB-.044);
      const yTT=Math.min(hJ.y-.075, topY-.22);           // nodo orizzontale/sella ribassato: orizzontale inclinato ~7 gradi
      const sJ=onSeat(yTT), mastTop=onSeat(yTT+.045), postTop=onSeat(topY).add(V(-.008,0));
      const tt=dir2(sJ,hJ), dt=dir2(dJ,G.bb);

      /* ---- tubo sterzo profondo che scende a filo nella testa forcella ---- */
      add(sweep([onHead(dT-.002), onHead((dT+dB)*.5), onHead(dB+.004)],
        keys([[0,.031,.031,.024],[.35,.032,.032,.026],[.75,.035,.035,.031],[1,.036,.036,.034]],2.5), F, {ref:fw, seg:30}));

      /* ---- copertura sterzo conica nera, a filo, con labbro corto verso l'attacco ---- */
      add(sweep([onHead(dT+.006), onHead((dT+dC)*.5), onHead(dC)],
        keys([[0,.0315,.0315,.0245],[.5,.027,.027,.0215],[1,.0225,.0225,.019]],2.5), m.dark, {ref:fw, seg:10}));
      const lip0=onHead(dC+.012), lipEnd=V(G.headT.x+.006, capTop+.004);
      add(sweep([lip0, lerp(lip0,lipEnd,.55).add(V(0,.004)), lipEnd],
        keys([[0,.012,.012,.017],[.6,.011,.011,.016],[1,.01,.01,.015]],2.6), m.dark, {ref:Y, seg:8}));

      /* ---- orizzontale: sottile, inclinato verso il nodo sella ---- */
      add(sweep([sJ.clone().addScaledVector(tt,-.004), lerp(sJ,hJ,.5), hJ.clone().addScaledVector(tt,.01)],
        keys([[0,.023,.025,.019],[.1,.019,.019,.016],[.25,.0165,.0165,.0145],[.62,.0165,.0165,.0148],[.84,.0168,.0172,.0215],[1,.019,.026,.024]],2.6), F, {ref:Y}));

      /* ---- obliquo: profondita quasi costante ~60 mm, si allarga solo sul movimento centrale ---- */
      add(sweep([dJ.clone().addScaledVector(dt,-.012), lerp(dJ,G.bb,.5), G.bb.clone().addScaledVector(dt,-.004)],
        keys([[0,.033,.032,.031],[.12,.03,.03,.029],[.5,.029,.029,.028],[.84,.03,.03,.03],[1,.031,.032,.037]],2.7), F, {ref:Y}));

      /* ---- tubo sella con bordo posteriore che segue la ruota, piantone corto ---- */
      add(sweep([G.bb, G.bb.clone().addScaledVector(st,.1).add(V(.007,0)), G.bb.clone().addScaledVector(st,.28).add(V(.005,0)), onSeat(yTT-.06), mastTop],
        keys([[0,.03,.024,.032],[.15,.022,.013,.022],[.45,.02,.018,.019],[.85,.021,.021,.018],[1,.022,.022,.019]],2.5), F, {ref:X}));

      /* ---- reggisella aero a D: ~38 mm al morsetto, si assottiglia salendo, leggero arretramento ---- */
      add(sweep([onSeat(yTT-.02), mastTop, postTop], keys([[0,.015,.024,.0115],[.3,.015,.023,.0112],[1,.012,.017,.0105]],2.1,4.5), m.dark, {ref:X, seg:10, rad:22}));
      const hdP=postTop.clone().add(V(-.004,.006));
      add(sweep([hdP.clone().add(V(-.022,-.004)), hdP.clone().add(V(.018,.004))], keys([[0,.007,.007,.017],[1,.007,.007,.017]],2.4), m.dark, {ref:Y, seg:2}));
      add(tube(postTop.clone().add(V(-.004,-.012)), hdP, .012, m.dark, 1.3));

      /* ---- nodo sterzo: fianco unico che raccorda orizzontale, obliquo e mento sulla testa forcella ---- */
      const nU=v=>{ const n=V(-v.y,v.x); return n.y<0? n.negate() : n; };      // normale verso l'alto
      const nT=nU(tt), nD=nU(dt);
      const A=onHead(dT+.002).addScaledVector(fw,.031), B=onHead(dB+.004).addScaledVector(fw,.036);
      const Bb=onHead(dB+.004).addScaledVector(fw,-.036), Cd=dJ.clone().addScaledVector(dt,.1).addScaledVector(nD,-.03);
      const Dd=dJ.clone().addScaledVector(dt,.15).addScaledVector(nD,.029), Et=hJ.clone().addScaledVector(tt,-.105).addScaledVector(nT,-.0165);
      const Ft=hJ.clone().addScaledVector(tt,-.07).addScaledVector(nT,.0165), Gt=onHead(dT+.002).addScaledVector(fw,-.031);
      const kChin=onHead(dB-.004).addScaledVector(fw,-.05), kIn=onHead((dT+dB)*.5-.01).addScaledVector(fw,-.06);
      const hs=new THREE.Shape(); hs.moveTo(A.x,A.y); hs.lineTo(B.x,B.y); hs.lineTo(Bb.x,Bb.y);
      hs.quadraticCurveTo(kChin.x,kChin.y,Cd.x,Cd.y); hs.lineTo(Dd.x,Dd.y);
      hs.quadraticCurveTo(kIn.x,kIn.y,Et.x,Et.y); hs.lineTo(Ft.x,Ft.y);
      hs.quadraticCurveTo(Gt.x-.01,Ft.y+(Gt.y-Ft.y)*.9,Gt.x,Gt.y); hs.lineTo(A.x,A.y);
      add(slab(hs,-.024,.024,F,.011));
      add(fillet(sJ, st.clone().negate(), .021, .018, tt, .024, .017, .05, F));          // orizzontale / sella
      add(fillet(G.bb, st, .022, .03, dt, .031, .034, .04, F));                              // sella / obliquo

      /* ---- scatola del movimento centrale tonda, 62 mm, con calotte scure ---- */
      add(sweep([V(G.bb.x,G.bb.y,-.044), V(G.bb.x,G.bb.y,.044)], keys([[0,.03,.03,.03],[.5,.032,.032,.032],[1,.03,.03,.03]],2.2), F, {ref:Y, side:X, seg:8, rad:36}));
      [-1,1].forEach(sd=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.006,28), m.dark); c.rotation.x=Math.PI/2; c.position.set(G.bb.x,G.bb.y,sd*.045); g.add(c); });

      /* ---- carro: foderi bassi dritti e alti, verticali ribassati e sottili, forcellini snelli ---- */
      const yStay=yTT-.115, sS=onSeat(yStay), rr=G.rear;
      const csA=V(G.bb.x-.02,G.bb.y+.003), csB=V(rr.x+.012,rr.y+.003), onCS=t=>lerp(csA,csB,t);
      [-1,1].forEach(sd=>{
        const p=[[0,.027],[.14,.038],[.5,.054],[1,.067]].map(([t,z])=>{ const q=onCS(t); q.z=sd*z; return q; });
        add(sweep(p, keys([[0,.02,.019,.0115],[.2,.018,.0165,.0105],[.6,.0135,.013,.0088],[1,.0105,.0105,.007]],2.6), F, {ref:Y, seg:28, rad:16}));
        add(sweep([V(sS.x+.004,sS.y,sd*.016), V(lerp(sS,rr,.5).x,lerp(sS,rr,.5).y,sd*.045), V(rr.x+.01,rr.y+.016,sd*.067)],
          keys([[0,.0095,.0095,.007],[.4,.008,.008,.0065],[1,.0068,.0068,.006]],2.3), F, {ref:Y, seg:24, rad:14}));
        const aSS=Math.atan2(sS.y-rr.y,sS.x-rr.x), aC=Math.atan2(csA.y-rr.y,csA.x-rr.x);
        add(slab(blob(rr, a=>.0115+.012*bump(a,aSS,.3)+.014*bump(a,aC,.32)), sd>0?.064:-.071, sd>0?.071:-.064, F, .002));
        add(tube(V(rr.x,rr.y,sd*.071), V(rr.x,rr.y,sd*.075), .0065, m.dark));
      });
      // forcellino del cambio, snello
      const hg=new THREE.Shape(); hg.moveTo(rr.x+.006,rr.y+.003); hg.lineTo(rr.x+.003,rr.y-.01); hg.lineTo(rr.x-.003,rr.y-.03);
      hg.lineTo(rr.x-.012,rr.y-.029); hg.lineTo(rr.x-.009,rr.y-.004); hg.lineTo(rr.x+.006,rr.y+.003);
      add(slab(hg,.071,.075,m.dark,.001));

      /* ---- forcella: testa piena a filo dello sterzo, foderi piatti dritti che si assottigliano ---- */
      const crownT=onHead(dB-.004), crownB=onHead(dB+.032), fr=G.front;
      add(sweep([crownT, onHead(dB+.016), crownB], keys([[0,.036,.036,.034],[.5,.035,.034,.035],[1,.031,.029,.037]],2.5), F, {ref:fw, seg:10}));
      [-1,1].forEach(sd=>{
        const p=[[0,.03],[.12,.04],[.5,.052],[.82,.056],[1,.058]].map(([t,z])=>{ const q=t<1?lerp(onHead(dB+.02),fr,t):fr.clone().add(V(0,.004)); q.z=sd*z; return q; });
        add(sweep(p, keys([[0,.028,.026,.014],[.1,.024,.023,.0118],[.3,.021,.02,.011],[.6,.0185,.0185,.0102],[.88,.0155,.0155,.009],[1,.0125,.0135,.0085]],2.6,2.1), F, {ref:fw, seg:30, rad:18}));
        add(slab(blob(fr, a=>.0115+.008*bump(a,Math.atan2(crownB.y-fr.y,crownB.x-fr.x),.5)), sd>0?.054:-.061, sd>0?.061:-.054, F, .002));
        add(tube(V(fr.x,fr.y,sd*.061), V(fr.x,fr.y,sd*.065), .0065, m.dark));
      });

      /* ---- portaborraccia: piccoli inserti ---- */
      [.42,.56].forEach(t=>{ const p=lerp(G.bb,dJ,t), up=V(-dt.y,dt.x); if(up.y<0) up.negate(); add(tube(p.clone().addScaledVector(up,.026), p.clone().addScaledVector(up,.031), .0035, m.dark)); });
      const sf=V(st.y,-st.x); [.3,.42].forEach(t=>{ const p=lerp(G.bb,sJ,t); add(tube(p.clone().addScaledVector(sf,.018), p.clone().addScaledVector(sf,.023), .0035, m.dark)); });

      /* ---- guarnitura minima (perno e pedivelle allineate all'obliquo) per i pedali; niente corone ne catena ---- */
      const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
      cs.add(tube(V(0,0,-.085), V(0,0,.085), .012, m.dark));
      const a=Math.atan2(dJ.y-G.bb.y, dJ.x-G.bb.x);
      [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>{
        const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, sd*.09);
        cs.add(tube(V(0,0,sd*.085), end, .008, m.dark, 1.6));
        attach(cs,'pedal_'+side,end);
      });

      attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
      attach(g,'saddle',postTop.clone().add(V(0,.03)));
      attach(g,'stem',G.headT.clone().add(V(0,.03)));
      return g;
    }
  };
})();
