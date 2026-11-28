/* Giant TCR Advanced SL (carbonio, freni a disco): geometria compatta (stack ~565, reach ~385, sterzo 73°, offset 47 mm,
   foderi 405 mm), orizzontale inclinato, sterzo rastremato, obliquo profondo, scatola press-fit a vista, reggisella integrato con cappuccio. */
(function(){
  const Zw = V(0,0,1);

  // Tubo lungo una curva: sec(t, sDaInizio, sDaFine) -> {h: semi-profondità nel piano, w: semi-larghezza Z, n, kamm, o}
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
  const ell = (mat, p, sx, sy, sz, rz) => { const e=new THREE.Mesh(new THREE.SphereGeometry(1,20,14), mat); e.position.copy(p); e.scale.set(sx,sy,sz); if(rz) e.rotation.z=rz; return e; };
  const cyl = (mat, p, r, len, axis, seg) => { const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,seg||20), mat); c.position.copy(p);
    c.quaternion.setFromUnitVectors(V(0,1,0), axis.clone().normalize()); return c; };

  // geometria reale per tipo, relativa al movimento centrale: il movimento e l'altezza sella restano quelli di geom()
  const GEO = {
    corsa: {reach:.385, stack:.565, hta:73,   rake:.047, cs:.405, sta:74.5, hl:.15,  jy:.45},
    gravel:{reach:.378, stack:.585, hta:71.5, rake:.05,  cs:.42,  sta:74,   hl:.165, jy:.44},
    citta: {reach:.365, stack:.605, hta:71,   rake:.05,  cs:.425, sta:73.5, hl:.18,  jy:.43}
  };

  CUSTOM['telai/giant-tcr-advanced-sl'] = { build(type){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type), P=GEO[type]||GEO.corsa;
    const inner=new THREE.MeshStandardMaterial({name:'nero_tecnico', color:0x111111, roughness:.8, side:THREE.DoubleSide});
    const bb=G.bb, rad=d=>d*Math.PI/180;
    const rear=V(bb.x-Math.sqrt(P.cs*P.cs-(G.rear.y-bb.y)**2), G.rear.y);

    /* ---- assi: sterzo e piantone dritti, mozzo anteriore dall'offset della forcella ---- */
    const ha=rad(P.hta), ax=V(Math.cos(ha),-Math.sin(ha)), up=ax.clone().negate();          // ax: asse sterzo verso il basso
    const hTop=bb.clone().add(V(P.reach,P.stack)), hAt=k=>hTop.clone().addScaledVector(ax,k), hBot=hAt(P.hl);
    const axY=hAt((hTop.y-G.front.y)/Math.sin(ha));                                           // asse sterzo all'altezza del mozzo
    const front=V(axY.x+P.rake/Math.sin(ha), G.front.y);
    const sa=rad(P.sta), sdir=V(-Math.cos(sa),Math.sin(sa)), sfw=V(sdir.y,-sdir.x);             // piantone verso l'alto, sfw in avanti
    const onSeat=y=>bb.clone().addScaledVector(sdir,(y-bb.y)/sdir.y);
    const d0=new THREE.Vector3().subVectors(G.seat,G.bb).normalize(), topY=G.seat.y+d0.y*G.post; // altezza sella del generico
    const J=onSeat(bb.y+P.jy), S=onSeat(bb.y+P.jy-.05);                                       // nodo orizzontale e nodo foderi verticali
    const mastEnd=onSeat(topY-.05), clamp=onSeat(topY+.03).add(V(-.014,0));                    // fine piantone integrato, morsetto binari

    /* ---- sterzo rastremato 1-1/8" -> 1-1/4": unico tubo liscio che in fondo si apre nella testa forcella, senza collari ---- */
    const sm=(x,a,b)=>{ const k=Math.min(1,Math.max(0,(x-a)/(b-a))); return k*k*(3-2*k); };
    const hh=k=>.0235+.0075*Math.min(1,Math.max(0,k/P.hl)), hw=k=>.0205+.0085*Math.min(1,Math.max(0,k/P.hl));
    const crownL=P.hl+.034;
    g.add(loft([hTop, hAt(P.hl*.5), hAt(P.hl), hAt(crownL)], (t,s)=>{ const c=sm(s,P.hl-.012,crownL-.008), e=Math.max(0,(s-crownL+.01)/.01);
      const dome=Math.sqrt(Math.max(.08,1-e*e));                                        // fondo arrotondato da cui escono gli steli
      return {h:(hh(Math.min(s,P.hl))-.004*c)*dome, w:(hw(s)+.019*c)*(.35+.65*dome), n:2.3}; }, F, {ns:48}));

    /* ---- obliquo dritto: profondo 60 mm, copre la metà bassa dello sterzo, più basso e largo verso il movimento ---- */
    const dtK=hAt(P.hl*.68), dtB=bb.clone().add(V(.006,.008));
    const dtU=new THREE.Vector3().subVectors(dtB,dtK).normalize(), dtN=V(-dtU.y,dtU.x);   // dtN: lato superiore/posteriore
    const dtA=dtK.clone().addScaledVector(dtU,-.014);                                     // parte davanti all'asse, nascosta nello sterzo
    g.add(loft([dtA, lerp(dtA,dtB,.5).addScaledVector(dtN,.003), dtB], (t,s,r)=>{ const k=Math.max(0,1-r/.45), a=sm(s,0,.045);
      return {h:(.018+.013*a)-.0095*(1-k)**1.2, w:(.02+.0085*a)+.0065*(1-k)**2, n:2.6}; }, F, {ns:40}));

    /* ---- orizzontale inclinato (~10°), bordo superiore a filo con lo sterzo ---- */
    if(G.step){
      g.add(loft([onSeat(bb.y+.22), V(bb.x+.12, bb.y+.245), V(bb.x+.27, bb.y+.33), hAt(P.hl*.5)], (t,s,r)=>({h:.019+.008*Math.max(0,1-r/.06), w:.02, n:2.4}), F, {ns:36}));
    } else {
      const ttB=hAt(.024);
      g.add(loft([J, lerp(J,ttB,.5).add(V(0,.002)), ttB], (t,s,r)=>({h:.0145+.006*Math.max(0,1-r/.09)**2, w:.019-.002*t, n:2.4}), F, {ns:30}));
      g.add(ell(F, J.clone().addScaledVector(sfw,.002), .019, .024, .018, Math.atan2(sdir.y,sdir.x)-Math.PI/2));   // raccordo morbido col piantone
    }

    /* ---- piantone/reggisella integrato: dritto, profilo a D costante, si allarga solo in Z verso la scatola ---- */
    const stA=bb.clone().addScaledVector(sdir,.01);
    g.add(loft([stA, lerp(stA,mastEnd,.5), mastEnd], (t,s)=>({h:.018, w:.0125+.013*Math.max(0,1-s/.12)**2, n:2.3, kamm:.6}), F, {aft:true, ns:28}));
    // nodo dei foderi verticali sul piantone
    g.add(ell(F, S.clone().addScaledVector(sfw,-.012), .012, .018, .016, Math.atan2(sdir.y,sdir.x)-Math.PI/2));

    /* ---- scatola press-fit 86 mm: cilindro largo (49 mm) con foro a vista, sotto il raccordo a V ---- */
    const ring=new THREE.Shape(); ring.absarc(0,0,.0245,0,Math.PI*2,false); const rh=new THREE.Path(); rh.absarc(0,0,.0205,0,Math.PI*2,true); ring.holes.push(rh);
    const shell=slab(ring,.084,0,F,.0012); shell.position.set(bb.x,bb.y,0); g.add(shell);
    g.add(cyl(inner, bb, .0204, .084, Zw, 28));
    const lip=new THREE.Shape(); lip.absarc(0,0,.0245,0,Math.PI*2,false); const lh=new THREE.Path(); lh.absarc(0,0,.0215,0,Math.PI*2,true); lip.holes.push(lh);
    [-1,1].forEach(s=>{ const l=slab(lip,.002,s*.0425,m.dark,0); l.position.x=bb.x; l.position.y=bb.y; g.add(l); });

    /* ---- foderi orizzontali profondi e asimmetrici (38 -> 15 mm), leggermente curvi verso il basso ---- */
    const csDir=v2(rear).sub(v2(bb)).normalize(), ssEnd=V(rear.x+.009,rear.y+.013), csEnd=V(rear.x+.013,rear.y+.002);
    [-1,1].forEach(s=>{
      const k=s>0?1.1:1, a=V(bb.x+csDir.x*.012, bb.y+.012, s*.026), b=V(csEnd.x,csEnd.y,s*.064);
      const mid=lerp(a,b,.5).add(V(0,-.005,s*.008));
      g.add(loft([a, mid, b], t=>({h:(.0205-.013*Math.pow(t,.75))*k, w:.0115-.0055*t, n:2.6}), F, {ns:26, nr:16}));
      // foderi verticali dritti e sottili (rastremati a 12 mm)
      const c=V(ssEnd.x,ssEnd.y,s*.063), d=V(S.x-sfw.x*.01,S.y-sfw.y*.01,s*.0125);
      g.add(loft([c, lerp(c,d,.5), d], t=>({h:.006+.0025*t, w:.006, n:2.4}), F, {ns:16, nr:14}));
      // forcellino posteriore compatto per perno passante
      const pr=v2(rear), uc=v2(bb).sub(pr).normalize(), us=v2(S).sub(pr).normalize();
      const pts=circ(pr,.0125,20).concat([pr.clone().addScaledVector(uc,.03).addScaledVector(rot90(uc),.0085), pr.clone().addScaledVector(uc,.03).addScaledVector(rot90(uc),-.007),
        pr.clone().addScaledVector(us,.026).addScaledVector(rot90(us),.006), pr.clone().addScaledVector(us,.026).addScaledVector(rot90(us),-.006)]);
      g.add(slab(shapeOf(hull(pts)),.006,s*.066,F,.0022));
    });
    // ponte dei foderi dietro la scatola
    g.add(ell(F, V(bb.x+csDir.x*.05, bb.y+.006, 0), .02, .016, .034, Math.atan2(csDir.y,csDir.x)));
    // perno passante 12x142 e forcellino del cambio a gancio, ~30 mm sotto il perno (lato destro)
    g.add(cyl(m.dark, rear, .0075, .156, Zw, 14));
    g.add(cyl(m.dark, V(rear.x,rear.y,-.076), .0115, .006, Zw, 16));
    const hg=shapeOf([V(.009,.007),V(.012,-.006),V(.007,-.026),V(-.001,-.034),V(-.009,-.03),V(-.011,-.02),V(-.006,-.012),V(-.01,.004)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)));
    g.add(slab(hg,.004,.072,m.dark,.0012));
    g.add(cyl(m.metal, V(rear.x-.002,rear.y-.026,.075), .0032, .008, Zw, 10));

    /* ---- forcella: steli dritti e sottili (30 -> 18 mm) con offset in avanti, puntali per perno passante ---- */
    const crownC=hAt(P.hl+.018);
    [-1,1].forEach(s=>{
      const a=V(crownC.x,crownC.y,s*.038), tip=V(front.x,front.y,s*.053);
      const bu=new THREE.Vector3().subVectors(tip,a).normalize();
      const end=tip.clone().addScaledVector(bu,.012);
      g.add(loft([a, lerp(a,tip,.5), tip, end], (t,sL,r)=>({h:.015-.006*t-.002*Math.max(0,1-r/.012), w:.0105-.003*t, n:2.5}), F, {ns:30, nr:16}));
      g.add(cyl(F, V(front.x,front.y,s*.055), .0115, .007, Zw, 16));
    });
    g.add(cyl(m.dark, front, .0075, .12, Zw, 14));
    g.add(cyl(m.dark, V(front.x,front.y,.062), .011, .005, Zw, 16));

    /* ---- serie sterzo: coperchio superiore nero ---- */
    g.add(cyl(m.dark, hAt(-.006), .022, .012, up, 24));

    /* ---- cappuccio del reggisella integrato (~70 mm): manicotto sul piantone e testa a cuneo arretrata con due viti ---- */
    const slvA=onSeat(topY-.07), slvB=onSeat(topY-.005);
    g.add(loft([slvA, lerp(slvA,slvB,.5), slvB], ()=>({h:.0205, w:.0148, n:2.3, kamm:.6}), m.dark, {aft:true, ns:6, nr:20}));
    const sTop=onSeat(topY-.012), cb=clamp.clone().add(V(0,-.011));
    const wedge=[sTop.clone().addScaledVector(sfw,.02), sTop.clone().addScaledVector(sfw,-.02), V(cb.x-.027,cb.y-.004), V(cb.x-.024,cb.y+.002), V(cb.x+.02,cb.y+.002), V(cb.x+.023,cb.y-.004)].map(v2);
    g.add(slab(shapeOf(hull(wedge)), .016, 0, m.dark, .004));
    const cradle=new THREE.Mesh(new THREE.BoxGeometry(.056,.007,.03), m.dark); cradle.position.set(clamp.x,clamp.y-.006,0); g.add(cradle);
    [-1,1].forEach(k=>{
      g.add(cyl(m.metal, V(clamp.x+k*.019,clamp.y-.008), .0028, .03, V(0,1,0), 8));
      g.add(cyl(m.metal, V(clamp.x+k*.019,clamp.y+.008), .005, .004, V(0,1,0), 8));
      const plate=new THREE.Mesh(new THREE.BoxGeometry(.05,.008,.006), m.dark); plate.position.set(clamp.x,clamp.y+.001,k*.012); g.add(plate);
    });

    /* ---- parafanghi solo per la versione città ---- */
    if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; g.add(f); };
      fender(rear,Math.PI*.18,Math.PI*.75); fender(front,Math.PI*.08,Math.PI*.7); }

    /* ---- guarnitura: telaio venduto senza, CRANKSET con i soli punti dei pedali (scatola a vista) ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); g.add(cs);
    const ang=.5;
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([s,a,side])=>attach(cs,'pedal_'+side,V(Math.cos(a)*.17, Math.sin(a)*.17, s*.09)));

    // ruote, sellino e manubrio seguono la geometria reale (movimento e altezza sella invariati)
    attach(g,'wheel_rear',rear); attach(g,'wheel_front',front);
    attach(g,'saddle',clamp);
    attach(g,'stem',hAt(-.012).add(V(0,.022)));
    return g;
  }};
})();
