/* Giant TCR Advanced SL (carbonio, freni a disco): geometria compatta con orizzontale molto inclinato,
   sterzo alto e rastremato, obliquo maggiorato, scatola press-fit a vista, reggisella a D lungo con testa a due viti. */
(function(){
  const Zw = V(0,0,1);
  const fl = (s, len, k) => 1 + k*Math.pow(Math.max(0, 1 - s/len), 2);   // allargamento ai raccordi

  // Tubo lungo una curva: sec(t, sDaInizio, sDaFine) -> {h: semi-profondità nel piano, w: semi-larghezza Z, n, kamm}
  function loft(pts, sec, mat, o){
    o = o || {};
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), NS = o.ns || 36, NR = o.nr || 20, L = cv.getLength();
    const pos = [], idx = [];
    for(let i=0;i<=NS;i++){
      const t=i/NS, c=cv.getPointAt(t), T=cv.getTangentAt(t);
      const B=Zw.clone().addScaledVector(T,-Zw.dot(T)).normalize(), N=new THREE.Vector3().crossVectors(B,T).normalize();
      const s=sec(t, t*L, (1-t)*L), e=2/(s.n||2), off=s.o||0;
      for(let j=0;j<NR;j++){
        const a=j/NR*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
        let u=Math.sign(ca)*Math.pow(Math.abs(ca),e), v=Math.sign(sa)*Math.pow(Math.abs(sa),e);
        const sideAft = o.aft ? (N.x>0 ? -u : u) : 0;
        if(s.kamm && sideAft>0){ v*=1-s.kamm*.45*sideAft; u*=1-s.kamm*.25; }
        const uu=u*s.h+off;
        pos.push(c.x+N.x*uu+B.x*v*s.w, c.y+N.y*uu+B.y*v*s.w, c.z+N.z*uu+B.z*v*s.w);
      }
    }
    for(let i=0;i<NS;i++) for(let j=0;j<NR;j++){
      const a=i*NR+j, b=i*NR+(j+1)%NR, c=a+NR, d=b+NR; idx.push(a,b,c, b,d,c);
    }
    if(o.cap!==false){
      const p0=cv.getPointAt(0), p1=cv.getPointAt(1), c0=pos.length/3; pos.push(p0.x,p0.y,p0.z, p1.x,p1.y,p1.z);
      for(let j=0;j<NR;j++){ const k=(j+1)%NR; idx.push(c0,k,j); idx.push(c0+1, NS*NR+j, NS*NR+k); }
    }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  }
  // lastra estrusa lungo Z da una THREE.Shape, centrata in z0
  function slab(shape, depth, z0, mat, bev){
    bev = bev==null ? .005 : bev;
    const geo=new THREE.ExtrudeGeometry(shape,{depth:depth, bevelEnabled:bev>0, bevelThickness:bev, bevelSize:bev*.8, bevelSegments:3, curveSegments:24});
    geo.translate(0,0,z0-depth/2); return new THREE.Mesh(geo, mat);
  }
  function hull(p){   // inviluppo convesso 2D
    p=p.slice().sort((a,b)=>a.x-b.x||a.y-b.y); const cr=(o,a,b)=>(a.x-o.x)*(b.y-o.y)-(a.y-o.y)*(b.x-o.x), lo=[], up=[];
    for(const q of p){ while(lo.length>1&&cr(lo[lo.length-2],lo[lo.length-1],q)<=0) lo.pop(); lo.push(q); }
    for(const q of p.slice().reverse()){ while(up.length>1&&cr(up[up.length-2],up[up.length-1],q)<=0) up.pop(); up.push(q); }
    return lo.slice(0,-1).concat(up.slice(0,-1));
  }
  const shapeOf = pts => { const s=new THREE.Shape(); pts.forEach((q,i)=> i? s.lineTo(q.x,q.y) : s.moveTo(q.x,q.y)); s.closePath(); return s; };
  const circ = (c,r,n) => Array.from({length:n||16},(_,k)=>new THREE.Vector2(c.x+Math.cos(k/(n||16)*Math.PI*2)*r, c.y+Math.sin(k/(n||16)*Math.PI*2)*r));
  const v2 = p => new THREE.Vector2(p.x,p.y);
  const rot90 = u => new THREE.Vector2(-u.y,u.x);
  function meet(p,u,q,w){ const d=u.x*w.y-u.y*w.x; if(Math.abs(d)<1e-6) return p.clone().add(q).multiplyScalar(.5); const t=((q.x-p.x)*w.y-(q.y-p.y)*w.x)/d; return p.clone().addScaledVector(u,t); }
  const ell = (mat, p, sx, sy, sz, rz) => { const e=new THREE.Mesh(new THREE.SphereGeometry(1,20,14), mat); e.position.copy(p); e.scale.set(sx,sy,sz); if(rz) e.rotation.z=rz; return e; };

  CUSTOM['telai/giant-tcr-advanced-sl'] = { build(type){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();            // asse piantone, verso l'alto
    const fwd=V(dir.y,-dir.x);                                                       // perpendicolare al piantone, in avanti
    const top=G.seat.clone().addScaledVector(dir,G.post);                            // testa reggisella (punto sella invariato)
    const J=G.seat.clone().addScaledVector(dir, G.step ? -.2 : -.17);               // nodo orizzontale/piantone, molto basso (compatto)
    const E=J.clone().addScaledVector(dir,.03);                                      // uscita reggisella
    const S=J.clone().addScaledVector(dir,-.06);                                     // nodo foderi verticali, sotto l'orizzontale

    /* ---- sterzo: asse più verticale che nel generico, così la forcella spinge avanti il perno ---- */
    const hd=.172, hAng=78.5*Math.PI/180;
    const ax=V(Math.cos(hAng),-Math.sin(hAng));                                      // asse sterzo verso il basso
    const hT=G.headT.clone().addScaledVector(ax,.014), hB=G.headT.clone().addScaledVector(ax,hd);
    const hAt=k=>G.headT.clone().addScaledVector(ax,k);
    // 45 mm in alto, 60 mm in basso, leggermente svasato alla base per la forcella
    g.add(loft([hT, hAt(.06), hAt(.12), hB, hAt(hd+.03)], (t,s,r)=>({h:.0225+.009*Math.min(1,s/hd)**2, w:.0205+.0085*Math.min(1,s/hd)+.019*Math.max(0,1-r/.04)**1.5, n:2.3}), F, {ns:24}));

    /* ---- obliquo maggiorato: abbraccia la parte bassa dello sterzo, si allarga al movimento ---- */
    const dtA=hAt(.115).add(V(-.006,0)), dtB=G.bb.clone().add(V(.012,.016));
    const dtU=new THREE.Vector3().subVectors(dtB,dtA).normalize();
    g.add(loft([dtA, lerp(dtA,dtB,.45).add(V(.004,.004)), dtB], (t,s,r)=>({h:(.024+.004*t)*fl(s,.13,.75)*fl(r,.14,.32), w:(.026+.006*t)*fl(s,.1,.15), n:2.6}), F));

    /* ---- orizzontale inclinato con grande raccordo sullo sterzo (circa 80 mm) ---- */
    if(G.step){
      g.add(loft([lerp(G.bb,J,.35), V(.1,.45), V(.32,.6), hAt(.09)], (t,s,r)=>({h:.019*fl(r,.08,.8), w:.019, n:2.4}), F));
    } else {
      const ttA=J.clone().addScaledVector(fwd,-.004), ttB=hAt(.045).add(V(-.004,0));
      g.add(loft([ttA, lerp(ttA,ttB,.5).add(V(0,.003)), lerp(ttA,ttB,.88), ttB], (t,s,r)=>{
        const f=fl(r,.085,1.0), f2=fl(s,.07,.9); return {h:.0145*f*f2, w:.0175*fl(s,.05,.25)*(1+.15*(f-1)), n:2.4, o:-.0145*((f-1)*.55+(f2-1)*.3)};   // bordo sopra dritto, sotto scende
      }, F, {ns:40}));
    }

    /* ---- piantone largo e schiacciato, molto allargato al movimento ---- */
    const stA=G.bb.clone().addScaledVector(dir,.006), stB=E;
    g.add(loft([stA, lerp(stA,stB,.45).addScaledVector(fwd,.004), stB], (t,s,r)=>({h:.0185*fl(s,.2,.85), w:.016*fl(s,.14,.9), n:2.3, kamm:.5}), F, {aft:true}));
    // raccordo morbido piantone/orizzontale (raggio ~30 mm) e nodo dei foderi
    if(!G.step){
      g.add(ell(F, J.clone().addScaledVector(dir,-.004), .019, .032, .0165, Math.atan2(dir.y,dir.x)-Math.PI/2));
    } else g.add(ell(F, E.clone().addScaledVector(dir,-.01), .022, .03, .017));
    g.add(ell(F, S.clone().addScaledVector(fwd,-.01), .013, .02, .0155, Math.atan2(dir.y,dir.x)-Math.PI/2));

    /* ---- zona movimento: raccordo a V di obliquo, piantone e foderi, scatola press-fit 86 mm a vista ---- */
    const bb2=v2(G.bb), csDir=v2(G.rear).sub(bb2).normalize();
    const arms=[ {u:v2(dtU).negate(), h:.03, L:.05}, {u:v2(dir), h:.025, L:.045}, {u:csDir, h:.018, L:.04} ];
    const sh=new THREE.Shape();
    arms.forEach(A=>{ A.n=rot90(A.u); A.R=bb2.clone().addScaledVector(A.u,A.L).addScaledVector(A.n,-A.h); A.Lf=bb2.clone().addScaledVector(A.u,A.L).addScaledVector(A.n,A.h); });
    sh.moveTo(arms[0].R.x,arms[0].R.y); sh.lineTo(arms[0].Lf.x,arms[0].Lf.y);
    for(let i=0;i<2;i++){ const A=arms[i], B=arms[i+1];
      const c=meet(A.Lf, A.u.clone().negate(), B.R, B.u.clone().negate());
      sh.quadraticCurveTo(c.x,c.y,B.R.x,B.R.y); sh.lineTo(B.Lf.x,B.Lf.y); }
    const Rb=.031, a0=Math.atan2(arms[2].u.y,arms[2].u.x)+Math.PI/2+.2, a1=Math.atan2(arms[0].u.y,arms[0].u.x)-Math.PI/2+2*Math.PI-.2;
    sh.lineTo(bb2.x+Math.cos(a0)*Rb, bb2.y+Math.sin(a0)*Rb); sh.absarc(bb2.x,bb2.y,Rb,a0,a1,false); sh.lineTo(arms[0].R.x,arms[0].R.y);
    const hole=new THREE.Path(); hole.absarc(bb2.x,bb2.y,.0215,0,Math.PI*2,true); sh.holes.push(hole);
    g.add(slab(sh,.03,0,F,.008));   // raccordo interno, più stretto dei tubi
    const hous=new THREE.Mesh(new THREE.CylinderGeometry(.031,.031,.07,28), F); hous.rotation.x=Math.PI/2; hous.position.copy(G.bb); g.add(hous);
    const ring=new THREE.Shape(); ring.absarc(0,0,.031,0,Math.PI*2,false); const rh=new THREE.Path(); rh.absarc(0,0,.0215,0,Math.PI*2,true); ring.holes.push(rh);
    const shell=slab(ring,.086,0,F,.0015); shell.position.set(G.bb.x,G.bb.y,0); g.add(shell);
    const inner=new THREE.MeshStandardMaterial({name:'nero_tecnico', color:0x111111, roughness:.8, side:THREE.DoubleSide});
    const bore=new THREE.Mesh(new THREE.CylinderGeometry(.0213,.0213,.084,24,1,true), inner); bore.rotation.x=Math.PI/2; bore.position.copy(G.bb); g.add(bore);
    [-1,1].forEach(s=>{ const cup=new THREE.Mesh(new THREE.TorusGeometry(.0175,.0035,8,24), m.dark); cup.position.set(G.bb.x,G.bb.y,s*.041); g.add(cup); });

    /* ---- foderi orizzontali alti (40 -> 20 mm), leggermente concavi verso il basso ---- */
    const rear=G.rear;
    [-1,1].forEach(s=>{
      const a=V(G.bb.x+csDir.x*.055, G.bb.y+csDir.y*.055-.004, s*.028), b=V(rear.x+.016,rear.y+.002,s*.064);
      const mid=lerp(a,b,.5).add(V(0,-.009,s*.008));
      g.add(loft([a, mid, b], t=>({h:.0195-.0095*t, w:.0115-.0035*t, n:2.6}), F, {ns:24, nr:16}));
      // foderi verticali sottili, dritti e schiacciati fino al nodo sotto l'orizzontale
      const c=V(rear.x+.01,rear.y+.014,s*.063), d=V(S.x-.012,S.y,s*.0135);
      g.add(loft([c, lerp(c,d,.5), d], (t,sA,r)=>({h:.0078*fl(r,.04,.45), w:.0062, n:2.4}), F, {ns:20, nr:14}));
      // forcellino posteriore per perno passante
      const pr=v2(rear), uc=csDir, us=v2(S).sub(pr).normalize();
      const pts=circ(pr,.0145,18).concat([pr.clone().addScaledVector(uc,.045).addScaledVector(rot90(uc),.011), pr.clone().addScaledVector(uc,.045).addScaledVector(rot90(uc),-.011),
        pr.clone().addScaledVector(us,.04).addScaledVector(rot90(us),.0075), pr.clone().addScaledVector(us,.04).addScaledVector(rot90(us),-.0075)]);
      g.add(slab(shapeOf(hull(pts)),.006,s*.066,F,.0025));
    });
    // ponte dei foderi dietro la scatola
    g.add(ell(F, V(G.bb.x+csDir.x*.065, G.bb.y+csDir.y*.065-.004, 0), .028, .019, .038, Math.atan2(csDir.y,csDir.x)));
    // perno passante 12x142 e forcellino del cambio a gancio, ~30 mm sotto il perno (lato destro)
    const axle=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.156,14), m.dark); axle.rotation.x=Math.PI/2; axle.position.copy(rear); g.add(axle);
    const capL=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.006,16), m.dark); capL.rotation.x=Math.PI/2; capL.position.set(rear.x,rear.y,-.075); g.add(capL);
    const hg=shapeOf([V(.004,.012),V(.014,.004),V(.006,-.026),V(-.002,-.036),V(-.012,-.04),V(-.017,-.032),V(-.01,-.026),V(-.006,-.01)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)));
    g.add(slab(hg,.004,.072,m.dark,.001));
    const hb=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.008,10), m.metal); hb.rotation.x=Math.PI/2; hb.position.set(rear.x-.012,rear.y-.034,.074); g.add(hb);

    /* ---- forcella: testa a filo con lo sterzo, steli larghi e piatti (38 -> 18 mm), puntale avanti ---- */
    const front=G.front, crownC=hAt(hd+.018);
    [-1,1].forEach(s=>{
      const a=V(crownC.x,crownC.y,s*.043), tip=V(front.x,front.y,s*.054);
      const bu=new THREE.Vector3().subVectors(tip,a).normalize(), bn=V(bu.y,-bu.x);      // bn verso l'avanti
      const mid=lerp(a,tip,.5).addScaledVector(bn,-.004), low=lerp(a,tip,.88);
      const end=tip.clone().addScaledVector(bu,.014).addScaledVector(bn,.004);
      g.add(loft([a, mid, low, tip, end], t=>({h:.027-.018*Math.pow(t,.8), w:.0125-.0045*t, n:2.5}), F, {ns:30, nr:16}));
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.0125,.0125,.008,16), F); dp.rotation.x=Math.PI/2; dp.position.set(front.x,front.y,s*.055); g.add(dp);
    });
    const fax=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.12,14), m.dark); fax.rotation.x=Math.PI/2; fax.position.copy(front); g.add(fax);
    const fcap=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.005,16), m.dark); fcap.rotation.x=Math.PI/2; fcap.position.set(front.x,front.y,.061); g.add(fcap);

    /* ---- serie sterzo: calotta bassa e coperchio sotto l'attacco ---- */
    const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0), ax.clone().negate());
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.021,.0235,.01,24), m.dark); cap.position.copy(hAt(.009)); cap.quaternion.copy(q); g.add(cap);
    const tc=new THREE.Mesh(new THREE.CylinderGeometry(.017,.0185,.014,24), m.dark); tc.position.copy(hAt(-.004)); tc.quaternion.copy(q); g.add(tc);

    /* ---- reggisella a D (35 mm, spesso come il piantone) con ~300 mm a vista e testa a due viti ---- */
    const pA=E.clone().addScaledVector(dir,-.05);
    g.add(loft([pA, lerp(pA,top,.5), top], t=>({h:.0185-.001*t, w:.012, n:2.2, kamm:1}), F, {aft:true, ns:10, nr:20}));
    const head=new THREE.Group(); head.position.copy(top); g.add(head);
    const neck=loft([V(0,-.012), V(.006,.004), V(.012,.014)], t=>({h:.0155-.004*t, w:.012, n:2.4}), m.dark, {ns:6, nr:16}); head.add(neck);
    const cradle=new THREE.Mesh(new THREE.BoxGeometry(.07,.008,.028), m.dark); cradle.position.set(.012,.018,0); head.add(cradle);
    [-1,1].forEach(k=>{
      const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.032,8), m.metal); bolt.position.set(.012+k*.024,.016,0); head.add(bolt);
      const nut=new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.005,8), m.metal); nut.position.set(.012+k*.024,.031,0); head.add(nut);
      const plate=new THREE.Mesh(new THREE.BoxGeometry(.06,.01,.006), m.dark); plate.position.set(.012,.026,k*.012); head.add(plate);
    });

    /* ---- parafanghi solo per la versione città ---- */
    if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; g.add(f); };
      fender(G.rear,Math.PI*.18,Math.PI*.75); fender(G.front,Math.PI*.08,Math.PI*.7); }

    /* ---- guarnitura: solo perno e pedivelle sottili per i pedali, la scatola resta a vista ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.16,16), m.dark); sp.rotation.x=Math.PI/2; cs.add(sp);
    const ang=Math.atan2(csDir.y,csDir.x);   // pedivella destra lungo il fodero, non copre la scatola
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([s,a,side])=>{
      const end=V(Math.cos(a)*.17, Math.sin(a)*.17, s*.09);
      cs.add(loft([V(Math.cos(a)*.02,Math.sin(a)*.02,s*.084), V(Math.cos(a)*.085,Math.sin(a)*.085,s*.087), end], t=>({h:.012-.004*t, w:.006, n:2.4}), m.dark, {ns:10, nr:12}));
      attach(cs,'pedal_'+side,end);
    });

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }};
})();
