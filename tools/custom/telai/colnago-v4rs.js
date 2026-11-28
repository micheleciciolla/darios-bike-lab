/* Colnago V4Rs (carbonio, freni a disco): sterzo snello con testa forcella a filo, obliquo aero tronco
   che si allarga al movimento, foderi bassi squadrati, piantone aero curvo, reggisella a D, guarnitura 2x. */
(function(){
  const Zw = V(0,0,1);
  const sm = (t,a,b)=>{ const x=Math.min(1,Math.max(0,(t-a)/(b-a))); return x*x*(3-2*x); };
  const mix = (a,b,t)=>a+(b-a)*t;

  // Tubo lungo una curva; sec(t) -> {h: semi-profondità nel piano, w: semi-larghezza in Z, n: esponente, kamm: coda tronca verso il retro}
  function loft(pts, sec, mat, o){
    o=o||{};
    const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), NS=o.ns||32, NR=o.nr||20, pos=[], idx=[];
    for(let i=0;i<=NS;i++){
      const t=i/NS, c=cv.getPointAt(t), T=cv.getTangentAt(t);
      let B=Zw.clone().addScaledVector(T,-Zw.dot(T)); if(B.length()<1e-3) B=V(0,1,0); B.normalize();
      const N=new THREE.Vector3().crossVectors(B,T).normalize(), s=sec(t), e=2/(s.n||2);
      for(let j=0;j<NR;j++){
        const a=j/NR*Math.PI*2, ca=Math.cos(a), sa=Math.sin(a);
        let u=Math.sign(ca)*Math.pow(Math.abs(ca),e), v=Math.sign(sa)*Math.pow(Math.abs(sa),e);
        const aft = N.x>0 ? -u : u;
        if(s.kamm && aft>0){ v*=1-s.kamm*.4*aft*aft; u*=1-s.kamm*.2; }
        pos.push(c.x+N.x*u*s.h+B.x*v*s.w, c.y+N.y*u*s.h+B.y*v*s.w, c.z+N.z*u*s.h+B.z*v*s.w);
      }
    }
    for(let i=0;i<NS;i++) for(let j=0;j<NR;j++){ const a=i*NR+j, b=i*NR+(j+1)%NR, c=a+NR, d=b+NR; idx.push(a,b,c, b,d,c); }
    const p0=cv.getPointAt(0), p1=cv.getPointAt(1), c0=pos.length/3; pos.push(p0.x,p0.y,p0.z, p1.x,p1.y,p1.z);
    for(let j=0;j<NR;j++){ const k=(j+1)%NR; idx.push(c0,k,j); idx.push(c0+1, NS*NR+j, NS*NR+k); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo,mat);
  }
  // lastra piana estrusa in Z da una lista di punti 2D, centrata in z0
  function plate(pts, depth, z0, mat, bev){
    const sh=new THREE.Shape(); pts.forEach((p,i)=> i? sh.lineTo(p.x,p.y) : sh.moveTo(p.x,p.y)); sh.closePath();
    bev = bev==null ? .0015 : bev;
    const geo=new THREE.ExtrudeGeometry(sh,{depth, bevelEnabled:bev>0, bevelThickness:bev, bevelSize:bev, bevelSegments:2, curveSegments:12});
    geo.translate(0,0,z0-depth/2); return new THREE.Mesh(geo,mat);
  }
  // corona dentata: anello da rIn a rOut con n denti, spessore th
  function ring(rIn, rOut, n, th, mat){
    const sh=new THREE.Shape();
    for(let k=0;k<n*2;k++){ const a=k/(n*2)*Math.PI*2, r=k%2? rOut-.0035 : rOut; k? sh.lineTo(Math.cos(a)*r,Math.sin(a)*r) : sh.moveTo(r,0); }
    sh.closePath(); const h=new THREE.Path(); h.absarc(0,0,rIn,0,Math.PI*2,true); sh.holes.push(h);
    const geo=new THREE.ExtrudeGeometry(sh,{depth:th, bevelEnabled:false, curveSegments:32}); geo.translate(0,0,-th/2);
    return new THREE.Mesh(geo,mat);
  }
  function blob(p, sx, sy, sz, rz, mat){ const o=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat); o.position.copy(p); o.scale.set(sx,sy,sz); o.rotation.z=rz||0; return o; }
  const zc=(p,z)=>V(p.x,p.y,z);

  CUSTOM['telai/colnago-v4rs'] = { build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type), add=o=>{ g.add(o); return o; };
    const bb=G.bb, rear=G.rear, front=G.front, hT=G.headT, hB=G.headB;
    const dir=new THREE.Vector3().subVectors(G.seat,bb).normalize(), fwd=V(dir.y,-dir.x);   // piantone e normale in avanti
    const onSeat=y=>bb.clone().addScaledVector(dir,(y-bb.y)/dir.y);
    const ax=new THREE.Vector3().subVectors(hB,hT).normalize(), hAft=V(ax.y,-ax.x);          // asse sterzo (in giù) e normale verso il retro
    const top=G.seat.clone().addScaledVector(dir,G.post);                                   // testa reggisella, come il telaio generico
    const J=onSeat(hT.y-.105);                                                                // nodo orizzontale/piantone
    const stub=J.clone().addScaledVector(dir,.03);                                           // piantone che sale a filo del reggisella

    /* ---- sterzo aero tronco a fianchi paralleli (~60 mm di profondità), testa forcella a filo ---- */
    const hc=t=>lerp(hT,hB,t).addScaledVector(hAft,.008);
    const crownB=hB.clone().addScaledVector(ax,.04).addScaledVector(hAft,.006);
    add(loft([hc(-.03), hc(.35), hc(.7), hc(1), crownB],
      t=>({h:.0305-.004*sm(t,.85,1), w:.0215+.022*sm(t,.72,1), n:2.7+.5*sm(t,.75,1), kamm:.45}), F, {ns:34, nr:24}));

    /* ---- obliquo aero tronco: 90 mm allo sterzo, 75 mm al centro, si allarga nel movimento ---- */
    const dtA=hB.clone().addScaledVector(ax,-.07).addScaledVector(hAft,.012), dtB=bb.clone().add(V(.01,.03));
    add(loft([dtA, lerp(dtA,dtB,.15), lerp(dtA,dtB,.5), lerp(dtA,dtB,.85), dtB],
      t=>({h:.031+.002*sm(t,.1,.3)+.008*sm(t,.75,1), w:.019+.004*sm(t,0,.25)+.012*sm(t,.7,1), n:2.5, kamm:.9}), F, {ns:36, nr:22}));

    /* ---- orizzontale: 45 mm allo sterzo, 30 mm al nodo sella, leggermente arcuato ---- */
    const ttA=hT.clone().addScaledVector(ax,.021).addScaledVector(hAft,.006), ttB=J.clone();
    add(loft([ttA, lerp(ttA,ttB,.2).add(V(0,.002)), lerp(ttA,ttB,.5).add(V(0,.003)), lerp(ttA,ttB,.82), ttB], t=>({h:mix(.0275,.0175,sm(t,0,.8)), w:mix(.0195,.0125,t), n:2.9}), F, {ns:30}));

    /* ---- piantone aero 45 mm, curvo vicino al movimento per seguire la ruota ---- */
    const stA=bb.clone().addScaledVector(dir,.015), stL=lerp(stA,J,.15).addScaledVector(fwd,.023), stM=lerp(stA,J,.3).addScaledVector(fwd,.027),
      stN=lerp(stA,J,.5).addScaledVector(fwd,.018), stO=lerp(stA,J,.75).addScaledVector(fwd,.006);
    add(loft([stA, stL, stM, stN, stO, J, stub], t=>({h:.0245+.012*(1-sm(t,0,.2))-.005*sm(t,.86,1), w:.016+.01*(1-sm(t,0,.22))-.0025*sm(t,.9,1), n:2.4, kamm:.45}), F, {ns:44}));

    /* ---- movimento centrale: nodo largo e alto (~90 mm), scatola da 86 mm ---- */
    add(blob(bb.clone().add(V(-.006,.016)), .058, .055, .041, 0, F));
    add(blob(bb.clone().addScaledVector(dir,.06).addScaledVector(fwd,.012), .03, .05, .03, Math.atan2(dir.y,dir.x)-Math.PI/2, F));   // raccordo piantone/movimento
    const shell=new THREE.Mesh(new THREE.CylinderGeometry(.0235,.0235,.088,24), F); shell.rotation.x=Math.PI/2; shell.position.copy(bb); add(shell);
    const bore=new THREE.Mesh(new THREE.CylinderGeometry(.0165,.0165,.09,20,1,true), new THREE.MeshStandardMaterial({name:'nero_tecnico', color:0x111111, roughness:.8, side:THREE.DoubleSide}));
    bore.rotation.x=Math.PI/2; bore.position.copy(bb); add(bore);

    /* ---- foderi bassi squadrati (35 mm alti) quasi dritti; foderi alti a lama, 10 cm sotto il nodo ---- */
    const csU=new THREE.Vector3().subVectors(rear,bb).normalize();
    const ssTop=onSeat(J.y-.078).addScaledVector(fwd,-.014);
    [-1,1].forEach(sd=>{
      const a=zc(bb.clone().addScaledVector(csU,.03).add(V(0,.004)),sd*.03), b=zc(rear.clone().add(V(.016,.002)),sd*.064);
      const m1=zc(lerp(a,b,.35),sd*.043), m2=zc(lerp(a,b,.7),sd*.056);
      add(loft([a,m1,m2,b], t=>({h:mix(.021,.0185,sm(t,.2,1)), w:mix(.0125,.009,t), n:3.4}), F, {ns:24, nr:18}));
      const c=zc(rear.clone().add(V(.008,.016)),sd*.063), d=zc(ssTop.clone().addScaledVector(fwd,.012),sd*.014);
      add(loft([c, zc(lerp(c,d,.33),sd*.052), zc(lerp(c,d,.7),sd*.034), d], t=>({h:.0105+.0095*sm(t,.55,.95), w:.006+.005*sm(t,.7,1), n:3.2}), F, {ns:24, nr:16}));
      // forcellino posteriore
      const pr=rear, u=csU.clone(), us=new THREE.Vector3().subVectors(ssTop,rear).normalize();
      const pts=[]; for(let k=0;k<14;k++){ const an=k/14*Math.PI*2; pts.push(new THREE.Vector2(pr.x+Math.cos(an)*.016, pr.y+Math.sin(an)*.016)); }
      const ext=[pr.clone().addScaledVector(u,.045).add(V(0,.012)), pr.clone().addScaledVector(u,.045).add(V(0,-.012)), pr.clone().addScaledVector(us,.04).addScaledVector(V(us.y,-us.x),.009), pr.clone().addScaledVector(us,.04).addScaledVector(V(us.y,-us.x),-.009)];
      const all=pts.concat(ext.map(p=>new THREE.Vector2(p.x,p.y))), cen=new THREE.Vector2(pr.x,pr.y);
      all.sort((p,q)=>Math.atan2(p.y-cen.y,p.x-cen.x)-Math.atan2(q.y-cen.y,q.x-cen.x));
      add(plate(all,.006,sd*.066,F,.002));
    });
    // ponte piatto e largo che avvolge il piantone dove arrivano i foderi alti
    add(loft([zc(ssTop,-.024), zc(ssTop,0), zc(ssTop,.024)], t=>({h:.026, w:.009, n:3.5}), F, {ns:10, nr:20}));
    const axle=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.16,14), m.dark); axle.rotation.x=Math.PI/2; axle.position.copy(rear); add(axle);
    add(plate([V(-.004,.006),V(.008,.0),V(.006,-.024),V(-.004,-.03),V(-.01,-.012)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)),.004,.074,m.dark,.001));

    /* ---- forcella: steli profondi dalla testa (40 -> 22 mm), inclinati come lo sterzo, perno passante ---- */
    [-1,1].forEach(sd=>{
      const a=zc(hB.clone().addScaledVector(ax,.012).addScaledVector(hAft,.004),sd*.042), tip=zc(front,sd*.054);
      const mid=lerp(a,tip,.5), end=tip.clone().add(V(.004,-.012));
      add(loft([a, lerp(a,tip,.2), mid, tip, end], t=>({h:.024-.013*sm(t,.38,1), w:mix(.0145,.0085,sm(t,.2,1)), n:2.5, kamm:.4}), F, {ns:26, nr:16}));
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.007,16), F); dp.rotation.x=Math.PI/2; dp.position.set(front.x,front.y,sd*.055); add(dp);
    });
    const fax=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.124,14), m.dark); fax.rotation.x=Math.PI/2; fax.position.copy(front); add(fax);

    /* ---- pinze dei freni a disco (lato sinistro) ---- */
    const caliper=(p,rz)=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.05,.022,.026), m.dark); b.position.copy(p); b.rotation.z=rz; add(b); };
    caliper(V(rear.x+.07,rear.y+.004+.07*(bb.y-rear.y)/(bb.x-rear.x)+.018,-.066), -.2);
    const fa=hB.clone().addScaledVector(hAft,.004), fb=lerp(fa,front,.8).addScaledVector(hAft,.019);
    caliper(V(fb.x,fb.y,-.058), Math.atan2(ax.y,ax.x));

    /* ---- serie sterzo: distanziale conico sotto l'attacco ---- */
    const spc=new THREE.Mesh(new THREE.CylinderGeometry(.018,.0195,.014,24), m.dark);
    spc.position.copy(hT).addScaledVector(ax,-.007); spc.quaternion.setFromUnitVectors(V(0,1,0), ax.clone().negate()); spc.scale.x=1.45; add(spc);

    /* ---- reggisella aero a D (35 mm), con testa a due viti ---- */
    const pA=J.clone().addScaledVector(dir,-.06);
    add(loft([pA, lerp(pA,top,.5), top], t=>({h:.0175, w:.012, n:2.3, kamm:1}), F, {ns:8, nr:20}));
    const head=new THREE.Group(); head.position.copy(top).add(V(0,.004)); add(head);
    const cradle=new THREE.Mesh(new THREE.BoxGeometry(.06,.009,.026), m.dark); cradle.position.y=.008; head.add(cradle);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.012,.016,.014,16), m.dark); neck.scale.z=.75; head.add(neck);
    [-1,1].forEach(k=>{ const clamp=new THREE.Mesh(new THREE.BoxGeometry(.048,.008,.008), m.dark); clamp.position.set(0,.018,k*.011); head.add(clamp); });

    /* ---- deragliatore anteriore sopra la corona grande ---- */
    const fdP=onSeat(bb.y+.118).addScaledVector(fwd,.034);
    add(blob(zc(fdP.clone().addScaledVector(fwd,.004),.012), .012,.02,.014,0,m.dark));
    add(tube(zc(fdP,.02), V(bb.x-.03,bb.y+.12,.064), .004, m.dark));
    const cageFD=new THREE.Mesh(new THREE.BoxGeometry(.06,.016,.006), m.dark); cageFD.position.set(bb.x-.03,bb.y+.113,.066); cageFD.rotation.z=-.3; add(cageFD);

    /* ---- pacco pignoni 12v (11-30) e cambio posteriore ---- */
    const zC=.055;
    for(let k=0;k<12;k++){ const r=mix(.061,.0225,k/11), c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.0016,k<6?36:24), m.metal);
      c.rotation.x=Math.PI/2; c.position.set(rear.x,rear.y,.024+k*.0037); add(c); }
    const carrier=new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.044,16), m.dark); carrier.rotation.x=Math.PI/2; carrier.position.set(rear.x,rear.y,.044); add(carrier);
    const Pg=V(rear.x+.008,rear.y-.066), Pt=V(rear.x-.006,rear.y-.135), rp=.011;
    add(plate([V(.006,-.012),V(.016,-.022),V(.004,-.058),V(-.012,-.05)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)),.012,.078,m.dark,.003));
    [[Pg,.0115],[Pt,.0115]].forEach(([p,r])=>{ const pu=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.004,20), m.dark); pu.rotation.x=Math.PI/2; pu.position.set(p.x,p.y,zC); add(pu); });
    const cage=[Pg.clone().add(V(.013,.004)),Pg.clone().add(V(-.006,.014)),Pt.clone().add(V(-.016,.002)),Pt.clone().add(V(-.004,-.016)),Pt.clone().add(V(.012,-.004))];
    add(plate(cage.map(p=>new THREE.Vector2(p.x,p.y)),.002,zC+.008,m.dark,.001));

    /* ---- guarnitura 2x (52/39) a 4 bracci con pedivelle cave ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); add(cs);
    const R1=.105, R2=.079;
    const big=ring(.084,R1,52,.004,m.dark); big.position.z=.059; cs.add(big);
    const small=ring(.066,R2,39,.0035,m.dark); small.position.z=.051; cs.add(small);
    const ang=.5;
    for(let k=0;k<4;k++){ const an=ang+Math.PI/4+k*Math.PI/2 - (k===1||k===3 ? .25 : 0);
      cs.add(loft([V(0,0,.06), V(Math.cos(an)*.045,Math.sin(an)*.045,.058), V(Math.cos(an)*.088,Math.sin(an)*.088,.056)], t=>({h:.011-.003*t, w:.0045, n:2.4}), m.dark, {ns:8, nr:12})); }
    const hub=new THREE.Mesh(new THREE.CylinderGeometry(.03,.034,.008,28), m.dark); hub.rotation.x=Math.PI/2; hub.position.z=.062; cs.add(hub);
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.17,16), m.dark); sp.rotation.x=Math.PI/2; cs.add(sp);
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([sd,a,side])=>{
      const end=V(Math.cos(a)*.17, Math.sin(a)*.17, sd*.09);
      cs.add(loft([V(0,0,sd*.068), V(Math.cos(a)*.06,Math.sin(a)*.06,sd*.076), V(Math.cos(a)*.14,Math.sin(a)*.14,sd*.087), end.clone().addScaledVector(V(Math.cos(a),Math.sin(a)),.014)],
        t=>({h:.022-.009*t, w:.0085, n:2.6}), m.dark, {ns:14, nr:14}));
      attach(cs,'pedal_'+side,end);
    });

    /* ---- catena: corona grande, pignone, rotelline del cambio ---- */
    const rc=.034, ch=[];
    for(let k=0;k<=8;k++){ const a=Math.PI/2 - k*Math.PI/8; ch.push(V(bb.x+Math.cos(a)*R1, bb.y+Math.sin(a)*R1, zC)); }   // da sopra, davanti, sotto
    ch.reverse();   // sotto -> davanti -> sopra
    const chain=[ ...ch.slice(1),
      V(lerp(bb,rear,.5).x, (bb.y+R1+rear.y+rc)/2, zC), V(rear.x, rear.y+rc, zC), V(rear.x-rc*.72, rear.y+rc*.72, zC), V(rear.x-rc, rear.y, zC), V(rear.x-rc*.6, rear.y-rc*.8, zC),
      V(Pg.x+rp*.6, Pg.y+rp*.8, zC), V(Pg.x+rp, Pg.y, zC), V(Pg.x+rp*.5, Pg.y-rp*.87, zC),
      V(Pt.x-rp, Pt.y+rp*.2, zC), V(Pt.x-rp*.6, Pt.y-rp*.8, zC), V(Pt.x+rp*.3, Pt.y-rp, zC),
      V(lerp(bb,rear,.5).x, (bb.y-R1+Pt.y-rp)/2, zC) ];
    add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chain,true,'centripetal'),180,.0035,6,true), m.dark));

    if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; add(f); };
      fender(rear,Math.PI*.18,Math.PI*.75); fender(front,Math.PI*.08,Math.PI*.7); }

    attach(g,'wheel_rear',rear); attach(g,'wheel_front',front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',hT.clone().add(V(0,.03)));
    return g;
  }};
})();
