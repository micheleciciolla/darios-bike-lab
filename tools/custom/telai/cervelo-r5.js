/* Cervélo R5 (telaio in carbonio, freni a disco): tubi a sezione schiacciata e rastremata,
   raccordi ampi, foderi verticali al nodo sella, reggisella a D, forcella rastremata con perno passante. */
(function(){
  const Zw = V(0,0,1);
  const fl = (s, len, k) => 1 + k*Math.pow(Math.max(0, 1 - s/len), 2);   // allargamento ai raccordi

  // Tubo lungo una curva: sec(t, sDaInizio, sDaFine) -> {h: semi-profondità nel piano, w: semi-larghezza Z, n: esponente, kamm}
  function loft(pts, sec, mat, o){
    o = o || {};
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), NS = o.ns || 36, NR = o.nr || 20, L = cv.getLength();
    const pos = [], idx = [];
    for(let i=0;i<=NS;i++){
      const t=i/NS, c=cv.getPointAt(t), T=cv.getTangentAt(t);
      const B=Zw.clone().addScaledVector(T,-Zw.dot(T)).normalize(), N=new THREE.Vector3().crossVectors(B,T).normalize();
      const s=sec(t, t*L, (1-t)*L), e=2/(s.n||2);
      for(let j=0;j<NR;j++){
        const a=j/NR*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
        let u=Math.sign(ca)*Math.pow(Math.abs(ca),e), v=Math.sign(sa)*Math.pow(Math.abs(sa),e);
        // coda tronca (Kamm) verso il lato -N se o.aft, cioè verso il retro della bici
        const sideAft = o.aft ? (N.x>0 ? -u : u) : 0;
        if(s.kamm && sideAft>0){ v*=1-s.kamm*.45*sideAft; u*=1-s.kamm*.25; }
        pos.push(c.x+N.x*u*s.h+B.x*v*s.w, c.y+N.y*u*s.h+B.y*v*s.w, c.z+N.z*u*s.h+B.z*v*s.w);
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
  function hull(p){   // inviluppo convesso 2D (monotone chain)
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

  // raccordo concavo tra due tubi che partono da J lungo uA e uB: tubo su una curva di Bézier con controllo in J (o in q)
  function fillet(J, uA, sA, uB, sB, d, mat, o){
    o=o||{}; const A=J.clone().addScaledVector(uA,d*(o.kA||1)), B=J.clone().addScaledVector(uB,d*(o.kB||1)), q=o.q||J, pts=[];
    for(let i=0;i<=10;i++){ const t=i/10; pts.push(A.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(q,2*t*(1-t)).addScaledVector(B,t*t)); }
    const k=o.k||.97, kt=t=>k*(.84+.16*Math.sin(Math.PI*t));   // più sottile agli estremi, che restano dentro i tubi
    return loft(pts, t=>({h:kt(t)*(sA.h+(sB.h-sA.h)*t), w:kt(t)*(sA.w+(sB.w-sA.w)*t), n:sA.n||2.3}), mat, {ns:24, nr:o.nr||18});
  }

  CUSTOM['telai/cervelo-r5'] = { build(type){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();            // asse piantone
    const ax=new THREE.Vector3().subVectors(G.headB,G.headT).normalize();           // asse sterzo, verso il basso
    const J=G.seat.clone().addScaledVector(dir,-.065);                               // nodo piantone/orizzontale/foderi
    const E=G.seat.clone().addScaledVector(dir,-.03);                                // uscita reggisella
    const top=G.seat.clone().addScaledVector(dir,G.post);                            // testa reggisella (come il telaio generico)
    const fwd=V(dir.y,-dir.x);                                                       // perpendicolare al piantone, in avanti

    /* ---- tubo sterzo rastremato (55 mm sotto, 45 mm sopra), che si allarga nella testa forcella ---- */
    const hT=G.headT.clone(), crown=G.headB.clone().addScaledVector(ax,.03);
    const hBot=crown.clone().addScaledVector(ax,.012);
    g.add(loft([hBot, lerp(hBot,hT,.5), hT], (t,s)=>{ const c=Math.pow(Math.max(0,1-Math.abs(s-.03)/.07),2), e=s<.02? Math.sqrt(Math.max(.12,1-Math.pow((.02-s)/.02,2))) : 1;
      return {h:(.0285-.005*t+.003*c)*e, w:(.0275-.005*t+.021*c)*Math.max(e,.92), n:2.3+.9*c}; }, F, {ns:36}));

    /* ---- obliquo: 50 mm allo sterzo, 65 mm al movimento ---- */
    const dtA=G.headB.clone().addScaledVector(ax,-.04);
    const dtU0=new THREE.Vector3().subVectors(G.bb,dtA).normalize(), nUp=V(-dtU0.y,dtU0.x); if(nUp.y<0) nUp.negate();
    const dtB=G.bb.clone().addScaledVector(nUp,.0095).addScaledVector(dtU0,-.018);
    const dtU=new THREE.Vector3().subVectors(dtB,dtA).normalize();
    const DT0={h:.025, w:.021, n:2.6}, DT1={h:.0325, w:.029, n:2.6};
    g.add(loft([dtA, lerp(dtA,dtB,.5).add(V(0,-.003)), dtB], t=>({h:DT0.h+(DT1.h-DT0.h)*t, w:DT0.w+(DT1.w-DT0.w)*t, n:2.6}), F));

    /* ---- orizzontale: 30 mm, leggermente schiacciato, sale verso lo sterzo ---- */
    const ttA=J.clone(), ttB=G.headT.clone().addScaledVector(ax,.032);
    const ttU=new THREE.Vector3().subVectors(ttB,ttA).normalize(), TT={h:.014, w:.0165, n:2.4};
    g.add(loft([ttA, lerp(ttA,ttB,.5).add(V(0,.003)), ttB], ()=>TT, F));

    /* ---- piantone aero tronco, leggermente curvo in avanti, più spesso al movimento ---- */
    const stA=G.bb.clone().addScaledVector(dir,.02), stB=E;
    const stM=lerp(stA,stB,.42).addScaledVector(fwd,.006), ST={h:.0225, w:.015, n:2.2};
    g.add(loft([stA, stM, stB], (t,s)=>({h:ST.h*fl(s,.12,.3), w:ST.w*fl(s,.12,.35), n:2.2, kamm:.8}), F, {aft:true}));

    /* ---- raccordi ampi ai nodi ---- */
    const up=ax.clone().negate(), HD={h:.026, w:.024, n:2.3}, dn=dir.clone().negate();
    const ssU=new THREE.Vector3().subVectors(G.rear,J).normalize(), csU=new THREE.Vector3().subVectors(G.rear,G.bb).normalize(), csDir=v2(csU);
    // sterzo: orizzontale e obliquo
    g.add(fillet(ttB, ttU.clone().negate(), TT, up, HD, .035, F));
    g.add(fillet(ttB, ttU.clone().negate(), TT, ax, HD, .045, F));
    g.add(fillet(dtA, dtU, DT0, up, HD, .055, F));
    g.add(fillet(dtA, dtU, DT0, ax, HD, .045, F));
    // nodo sella: orizzontale, piantone e foderi verticali
    g.add(fillet(J, ttU, TT, dn, ST, .075, F, {kB:1.1}));
    // movimento centrale: V tra obliquo e piantone, ponte dei foderi
    const bis=(a,b)=>a.clone().add(b).normalize();
    g.add(fillet(G.bb, dtU.clone().negate(), DT1, dir, {h:.028,w:.02}, .085, F, {kB:1.05, q:G.bb.clone().addScaledVector(bis(dtU.clone().negate(),dir),.03)}));
    g.add(fillet(G.bb, dir, {h:.026,w:.02}, csU, {h:.017,w:.032}, .075, F, {kA:1.15, q:G.bb.clone().addScaledVector(bis(dir,csU),.028)}));
    g.add(loft([G.bb.clone().addScaledVector(csU,.03), G.bb.clone().addScaledVector(csU,.08)], t=>({h:.019-.002*t, w:.034, n:3}), F, {ns:6}));
    // scatola: anello largo 86 mm (sporge dai lati), foro passante libero
    const ring=new THREE.Shape(); ring.absarc(0,0,.0225,0,Math.PI*2,false); const rh=new THREE.Path(); rh.absarc(0,0,.0165,0,Math.PI*2,true); ring.holes.push(rh);
    const shell=slab(ring,.082,0,F,.002); shell.position.set(G.bb.x,G.bb.y,0); g.add(shell);
    const ring2=new THREE.Shape(); ring2.absarc(0,0,.0275,0,Math.PI*2,false); const rh2=new THREE.Path(); rh2.absarc(0,0,.0166,0,Math.PI*2,true); ring2.holes.push(rh2);
    const body=slab(ring2,.05,0,F,.006); body.position.set(G.bb.x,G.bb.y,0); g.add(body);   // corpo del movimento tra i tubi

    /* ---- foderi orizzontali: dritti, rastremati 35 -> 20 mm, uniti al movimento dal ponte ---- */
    const rear=G.rear;
    [-1,1].forEach(s=>{
      const a=V(G.bb.x,G.bb.y,0).add(V(csDir.x*.028,csDir.y*.028-.002,s*.022)), b=V(rear.x+.012,rear.y-.002,s*.066);
      g.add(loft([a, lerp(a,b,.5), b], t=>({h:.0175-.0075*t, w:.0115-.004*t, n:2.5}), F, {ns:20, nr:16}));
      // foderi verticali sottili e dritti fino al nodo sella
      const c=V(rear.x+.008,rear.y+.012,s*.064), d=V(J.x-.006,J.y-.002,s*.0085);
      g.add(loft([c, lerp(c,d,.5), d], (t,sA,r)=>({h:.0085, w:.0075*fl(r,.06,.15), n:2.3}), F, {ns:20, nr:14}));
      // forcellino posteriore
      const pr=v2(rear), uc=csDir.clone().negate(), us=v2(J).sub(pr).normalize();
      const pts=circ(pr,.0155,18).concat([pr.clone().addScaledVector(uc,.038).addScaledVector(rot90(uc),.011), pr.clone().addScaledVector(uc,.038).addScaledVector(rot90(uc),-.011),
        pr.clone().addScaledVector(us,.035).addScaledVector(rot90(us),.008), pr.clone().addScaledVector(us,.035).addScaledVector(rot90(us),-.008)]);
      g.add(slab(shapeOf(hull(pts)),.006,s*.0665,F,.0025));
    });
    // perno passante 12x142 e forcellino cambio (lato destro)
    const axle=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.158,14), m.dark); axle.rotation.x=Math.PI/2; axle.position.copy(rear); g.add(axle);
    const capL=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.006,16), m.dark); capL.rotation.x=Math.PI/2; capL.position.set(rear.x,rear.y,-.076); g.add(capL);
    const hg=shapeOf([V(-.006,-.004),V(.008,-.004),V(.006,-.014),V(-.002,-.026),V(-.009,-.027),V(-.011,-.012)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)));
    g.add(slab(hg,.004,.071,m.dark,.001));
    const capR=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.005,16), m.metal); capR.rotation.x=Math.PI/2; capR.position.set(rear.x,rear.y,.077); g.add(capR);

    /* ---- forcella: steli 40 -> 20 mm dalla testa, leggera curva in avanti in punta, perno passante ---- */
    const front=G.front;
    [-1,1].forEach(s=>{
      const a=V(crown.x,crown.y,s*.036).addScaledVector(ax,-.03), tip=V(front.x,front.y,s*.054);
      const bu=new THREE.Vector3().subVectors(tip,a).normalize(), bn=V(-bu.y,bu.x);   // bn verso il retro
      const mid=lerp(a,tip,.5).addScaledVector(bn,.003), low=lerp(a,tip,.88).addScaledVector(bn,-.001);
      const end=tip.clone().addScaledVector(bu,.012).add(V(.003,0,0));
      g.add(loft([a, mid, low, tip, end], t=>({h:.02-.01*t, w:.012-.004*t, n:2.3}), F, {ns:28, nr:16}));
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.0125,.0125,.008,16), F); dp.rotation.x=Math.PI/2; dp.position.set(front.x,front.y,s*.055); g.add(dp);
    });
    const fax=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.122,14), m.dark); fax.rotation.x=Math.PI/2; fax.position.copy(front); g.add(fax);
    const fcap=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.005,16), m.dark); fcap.rotation.x=Math.PI/2; fcap.position.set(front.x,front.y,.062); g.add(fcap);

    /* ---- calotta serie sterzo e coperchio, sotto l'attacco ---- */
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.0205,.0235,.012,24), m.dark);
    cap.position.copy(G.headT).addScaledVector(ax,-.006); cap.quaternion.setFromUnitVectors(V(0,1,0), ax.clone().negate()); g.add(cap);
    const spc=new THREE.Mesh(new THREE.CylinderGeometry(.018,.0195,.014,24), m.dark);
    spc.position.copy(G.headT).addScaledVector(ax,-.019); spc.quaternion.copy(cap.quaternion); g.add(spc);

    /* ---- reggisella a D (20 x 35 mm) con testa a due viti ---- */
    const pA=E.clone().addScaledVector(dir,-.06);
    g.add(loft([pA, lerp(pA,top,.5), top], t=>({h:.0175, w:.01, n:2.2, kamm:1}), F, {aft:true, ns:8, nr:20}));
    const head=new THREE.Group(); head.position.copy(top).add(V(0,.006)); g.add(head);
    const cradle=new THREE.Mesh(new THREE.BoxGeometry(.062,.008,.026), m.dark); cradle.position.y=.006; head.add(cradle);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.012,.014,.012,16), m.dark); neck.scale.z=.7; head.add(neck);
    [-1,1].forEach(k=>{ const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.03,8), m.metal); bolt.position.set(k*.022,.008,0); head.add(bolt);
      const nut=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.005,8), m.metal); nut.position.set(k*.022,.022,0); head.add(nut); });
    [-1,1].forEach(k=>{ const clamp=new THREE.Mesh(new THREE.BoxGeometry(.05,.008,.008), m.dark); clamp.position.set(0,.016,k*.011); head.add(clamp); });

    /* ---- guarnitura: solo perno e pedivelle che portano i pedali, niente corone ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.17,16), m.dark); sp.rotation.x=Math.PI/2; cs.add(sp);   // perno 24 mm
    const ang=.5;
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([s,a,side])=>{
      const end=V(Math.cos(a)*.17, Math.sin(a)*.17, s*.09);
      cs.add(loft([V(0,0,s*.082), V(Math.cos(a)*.085,Math.sin(a)*.085,s*.086), end], t=>({h:.014-.005*t, w:.006, n:2.4}), m.dark, {ns:10, nr:12}));
      attach(cs,'pedal_'+side,end);
    });

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }};
})();
