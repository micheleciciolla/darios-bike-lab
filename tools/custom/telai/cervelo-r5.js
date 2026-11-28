/* Cervélo R5 (telaio in carbonio, freni a disco): obliquo dritto e alto, sterzo lungo e rastremato con spessori integrati,
   orizzontale inclinato con raccordo ampio al piantone, foderi verticali dritti e sottili, nodo del movimento ampio e liscio, forcella rastremata con perno passante.
   Venduto come telaio: CRANKSET contiene solo i punti dei pedali. */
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

  // raccordo concavo nell'angolo tra due tubi uscenti da J (direzioni uA, uB; sezioni {h,w}): il bordo esterno
  // segue una Bézier tangente ai bordi dei due tubi, a distanza d dallo spigolo
  function fillet(J, uA, A, uB, B, d, mat, o){
    o=o||{};
    const nA=uB.clone().addScaledVector(uA,-uB.dot(uA)).normalize(), nB=uA.clone().addScaledVector(uB,-uA.dot(uB)).normalize();
    const C=meet(J.clone().addScaledVector(nA,A.h), uA, J.clone().addScaledVector(nB,B.h), uB);
    const dA=d*(o.kA||1), dB=d*(o.kB||1), P0=C.clone().addScaledVector(uA,dA), P2=C.clone().addScaledVector(uB,dB);
    const hf=Math.min(A.h,B.h)*(o.k||.7), pts=[];
    for(let i=0;i<=12;i++){ const t=i/12, inw=nA.clone().lerp(nB,t).normalize().negate();
      pts.push(P0.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(C,2*t*(1-t)).addScaledVector(P2,t*t).addScaledVector(inw,hf)); }
    const kw=o.kw||.85;
    return loft(pts, t=>({h:hf, w:kw*(A.w+(B.w-A.w)*t), n:2.3}), mat, {ns:24, nr:18});
  }
  const bez=(a,c,b,t)=>a.clone().multiplyScalar((1-t)*(1-t)).addScaledVector(c,2*t*(1-t)).addScaledVector(b,t*t);
  const sm=x=>{ x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x); };
  const neg=u=>u.clone().negate();
  const along=(p,u,d)=>p.clone().addScaledVector(u,d);

  CUSTOM['telai/cervelo-r5'] = { build(type){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize();            // asse piantone, verso l'alto
    const ax=new THREE.Vector3().subVectors(G.headB,G.headT).normalize(), up=neg(ax); // asse sterzo
    const fwd=V(dir.y,-dir.x);                                                       // perpendicolare al piantone, in avanti
    const J=along(G.seat,dir,-.155);                                                 // nodo basso: orizzontale inclinato (~0,2 m/m)
    const E=along(J,dir,.04);                                                        // il piantone sporge 4 cm sopra il nodo
    const top=along(G.seat,dir,G.post);                                              // testa reggisella (come il telaio generico)
    const bb=G.bb, rear=G.rear, front=G.front;

    /* ---- sterzo corto e rastremato: 54 mm sotto, 43 mm sopra; in basso continua liscio nella testa forcella ---- */
    const hT=G.headT.clone(), hBot=along(G.headB,ax,.012);
    const HTs=(t)=>({h:.027-.0055*t, w:.024-.0045*t});
    // un solo pezzo dallo sterzo alla testa forcella: in basso si allarga a filo negli steli, senza scalini
    const cEnd=along(hBot,ax,.03), Lh=cEnd.distanceTo(hT);
    g.add(loft([cEnd, hBot, lerp(hBot,hT,.5), hT], (t,sA)=>{ const q=HTs(Math.min(1,Math.max(0,(sA-.03)/(Lh-.03)))), k=sm(1-sA/.1), b=1-sm(sA/.016);
      return {h:q.h-.0025*k-.002*b, w:q.w+.0125*k-.004*b, n:2.4+.3*k}; }, F, {ns:40}));
    // spessori a D (retro piatto) a filo del tubo fino al tappo superiore dell'attacco integrato
    const sp0=hT, sp1=along(hT,up,.026), Dsec=(h,w)=>()=>({h, w, n:2.6, kamm:1});
    g.add(loft([sp0, sp1], Dsec(.0215,.0192), F, {ns:4, aft:true}));
    g.add(loft([along(hT,up,.0085), along(hT,up,.0095)], Dsec(.0218,.0195), m.dark, {ns:1, aft:true}));   // linea tra telaio e spessore
    g.add(loft([along(sp1,up,-.001), along(sp1,up,.004)], Dsec(.0205,.0182), m.dark, {ns:2, aft:true}));   // tappo a D

    /* ---- orizzontale sottile, sale verso lo sterzo ---- */
    const ttA=J.clone(), ttB=along(G.headT,ax,.034);
    const ttU=new THREE.Vector3().subVectors(ttB,ttA).normalize(), TT0={h:.0135, w:.016}, TT1={h:.016, w:.0175};
    g.add(loft([ttA, lerp(ttA,ttB,.5), ttB], t=>({h:TT0.h+(TT1.h-TT0.h)*sm(t), w:TT0.w+(TT1.w-TT0.w)*t, n:2.4}), F));

    /* ---- obliquo dritto a sezione costante (57 mm), fino al centro del movimento ---- */
    const dtA=along(G.headB,ax,-.048);
    const dtU=new THREE.Vector3().subVectors(bb,dtA).normalize(), DT={h:.031, w:.025};
    const dtB=bb.clone();
    g.add(loft([dtA, lerp(dtA,dtB,.5), dtB], (t,s,r)=>{ const k=sm(1-r/.09), q=sm(s/.05); return {h:.025+(DT.h-.004*sm(t*1.4)+.002*k-.025)*q, w:DT.w*(.9+.1*q)+.006*t, n:2.6}; }, F));

    /* ---- piantone quasi dritto, leggera curva in avanti sopra il movimento ---- */
    const stA=bb.clone(), stB=E;
    const ST={h:.0175, w:.0155}, stP=[stA, lerp(stA,stB,.22).addScaledVector(fwd,.006), lerp(stA,stB,.45).addScaledVector(fwd,.0075), lerp(stA,stB,.75).addScaledVector(fwd,.003), stB];
    g.add(loft(stP, (t,s)=>({h:ST.h*fl(s,.1,.25), w:ST.w*fl(s,.1,.3), n:2.2, kamm:.6}), F, {aft:true}));

    /* ---- raccordi allo sterzo: l'orizzontale si apre nello sterzo, l'obliquo entra liscio nella testa forcella ---- */
    const HTt=HTs(.85), HTb=HTs(.2), ttBack=neg(ttU), dtBack=dtU;
    g.add(fillet(ttB, ttBack, TT1, ax, HTt, .03, F, {kB:1.3}));
    g.add(fillet(ttB, ttBack, TT1, up, HTt, .012, F));
    g.add(fillet(dtA, dtBack, DT, up, HTb, .035, F, {kA:1.4}));
    g.add(fillet(dtA, dtBack, DT, ax, HTb, .026, F, {kB:.9}));

    /* ---- nodo sella: raccordo ampio (r ~35 mm) orizzontale/piantone; foderi verticali dritti e sottili (15 mm) subito dietro ---- */
    const csU=new THREE.Vector3().subVectors(rear,bb).normalize(), dn=neg(dir);
    const ssEnd=V(rear.x+.009,rear.y+.011,0), S0=along(J,dir,-.012), ssU=new THREE.Vector3().subVectors(ssEnd,S0).normalize();
    [-1,1].forEach(s=>{
      const a=V(S0.x,S0.y,s*.006).addScaledVector(ssU,.006), c=V(ssEnd.x,ssEnd.y,s*.064);
      g.add(loft([a, lerp(a,c,.5), c], (t,sA)=>{ const k=sm(sA/.06); return {h:.0075+.006*(1-k), w:.0075+.003*(1-k), n:2.2}; }, F, {ns:24, nr:14}));
    });
    g.add(fillet(J, ttU, TT0, dn, ST, .036, F, {k:.8}));      // angolo interno del triangolo anteriore, raggio ampio
    g.add(fillet(J, dir, ST, ttU, TT0, .014, F));             // sopra l'orizzontale, davanti alla sporgenza del piantone
    // testa del piantone chiusa con il collarino integrato
    g.add(loft([along(E,dir,-.004), along(E,dir,.002)], ()=>({h:.0182, w:.0162, n:2.2, kamm:.6}), m.dark, {ns:1, aft:true}));

    /* ---- nodo del movimento: scatola tonda larga, obliquo, piantone e foderi che vi entrano senza scalini ---- */
    const R_BB=.0265, shell=new THREE.Mesh(new THREE.CylinderGeometry(R_BB,R_BB,.082,32), F);
    shell.rotation.x=Math.PI/2; shell.position.copy(bb); g.add(shell);
    // facce della scatola (86 mm): calotte scure dei cuscinetti con il foro del perno
    const cup=new THREE.Shape(); cup.absarc(0,0,.0175,0,Math.PI*2,false); const ch=new THREE.Path(); ch.absarc(0,0,.0122,0,Math.PI*2,true); cup.holes.push(ch);
    [-1,1].forEach(s=>{ const c=slab(cup,.003,s*.0405,m.dark,0); c.position.set(bb.x,bb.y,0); g.add(c);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.0122,.0122,.002,20), m.tire); d.rotation.x=Math.PI/2; d.position.set(bb.x,bb.y,s*.038); g.add(d); });
    // l'obliquo si allarga nel nodo del movimento: largo, con la pancia tonda sotto la linea dei foderi
    g.add(loft([along(bb,dtU,-.09), along(bb,dtU,-.035), bb.clone(), along(bb,csU,.022)], (t,sA,r)=>{ const k=sm(sA/.07), e=Math.sqrt(Math.max(.25,1-Math.pow(Math.max(0,.012-r)/.012,2)));
      return {h:(DT.h-.0042+(.0345-DT.h+.0042)*k)*e, w:(DT.w+.0052+(.037-DT.w-.0052)*k)*e, n:2.3+.3*(1-k)}; }, F, {ns:24}));
    g.add(fillet(bb, neg(dtU), {h:DT.h-.0028, w:DT.w}, dir, {h:ST.h*1.25, w:ST.w*1.3}, .032, F, {kA:1.5}));   // V obliquo/piantone
    g.add(fillet(bb, dir, {h:ST.h*1.25, w:ST.w*1.3}, csU, {h:.0172, w:.02}, .02, F, {kB:1.3}));            // piantone/foderi

    /* ---- foderi orizzontali: dritti, rastremati 35 -> 20 mm, dal nodo al forcellino ---- */
    [-1,1].forEach(s=>{
      const a=V(bb.x,bb.y,0).addScaledVector(csU,.008).setZ(s*.021), b=V(rear.x+.011,rear.y-.002,s*.066);
      g.add(loft([a, lerp(a,b,.5), b], t=>({h:.0172-.0072*t, w:.0115-.0045*t, n:2.5}), F, {ns:20, nr:16}));
      // forcellino compatto per perno passante (~30 mm)
      const pr=v2(rear), uc=v2(csU).negate();
      const ust=v2(J).sub(pr).normalize();
      const pts=circ(pr,.0115,18).concat([pr.clone().addScaledVector(uc,-.022).addScaledVector(rot90(uc),.0085), pr.clone().addScaledVector(uc,-.022).addScaledVector(rot90(uc),-.0085),
        pr.clone().addScaledVector(ust,.02).addScaledVector(rot90(ust),.0065), pr.clone().addScaledVector(ust,.02).addScaledVector(rot90(ust),-.0065)]);
      g.add(slab(shapeOf(hull(pts)),.006,s*.0665,F,.0025));
    });
    // perno passante 12x142 e forcellino cambio (lato destro)
    const axle=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.158,14), m.dark); axle.rotation.x=Math.PI/2; axle.position.copy(rear); g.add(axle);
    const capL=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.006,16), m.dark); capL.rotation.x=Math.PI/2; capL.position.set(rear.x,rear.y,-.076); g.add(capL);
    const hg=shapeOf([V(-.006,-.004),V(.007,-.004),V(.005,-.013),V(-.002,-.023),V(-.008,-.024),V(-.01,-.011)].map(p=>new THREE.Vector2(rear.x+p.x,rear.y+p.y)));
    g.add(slab(hg,.004,.071,m.dark,.001));
    const capR=new THREE.Mesh(new THREE.CylinderGeometry(.0095,.0095,.005,16), m.metal); capR.rotation.x=Math.PI/2; capR.position.set(rear.x,rear.y,.077); g.add(capR);

    /* ---- forcella: testa a filo dello sterzo, steli rastremati 40 -> 20 mm, curva in avanti nel terzo basso ---- */
    [-1,1].forEach(s=>{
      const a=V(hBot.x,hBot.y,s*.012).addScaledVector(ax,-.02), tip=V(front.x,front.y,s*.054);
      const bu=new THREE.Vector3().subVectors(tip,a).normalize(), bf=V(-bu.y,bu.x);   // bf verso l'avanti
      // in alto segue l'asse dello sterzo (testa a filo), poi scende verso il perno con la punta che piega in avanti
      const La=a.distanceTo(tip), onAx=d=>{ const q=along(a,ax,d); q.z=a.z+(tip.z-a.z)*d/La; return q; };
      const p2=lerp(a,tip,.45).addScaledVector(bf,.002), p3=lerp(a,tip,.8).addScaledVector(bf,.0015);
      const end=along(tip,bu,.008);
      g.add(loft([a, onAx(.04), p2, p3, tip, end], (t,sA,r)=>{ const k=sm((sA-.05)/.06), e=Math.sqrt(Math.max(.2,1-Math.pow(Math.max(0,.008-r)/.008,2))); return {h:(.0245-.0045*k-.0095*sm(t*1.1))*e, w:(.0135+.003*(1-sm(sA/.09))-.0045*t)*e, n:2.3}; }, F, {ns:36, nr:16}));
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.008,16), F); dp.rotation.x=Math.PI/2; dp.position.set(front.x,front.y,s*.055); g.add(dp);
    });
    const fax=new THREE.Mesh(new THREE.CylinderGeometry(.0075,.0075,.122,14), m.dark); fax.rotation.x=Math.PI/2; fax.position.copy(front); g.add(fax);
    const fcap=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.005,16), m.dark); fcap.rotation.x=Math.PI/2; fcap.position.set(front.x,front.y,.062); g.add(fcap);

    /* ---- reggisella a D (20 x 35 mm) con testa piccola a due viti ---- */
    const pA=along(E,dir,-.06);
    g.add(loft([pA, lerp(pA,top,.5), top], t=>({h:.0165, w:.0105, n:2.2, kamm:1}), F, {aft:true, ns:8, nr:20}));
    const head=new THREE.Group(); head.position.copy(top).add(V(0,.004)); g.add(head);
    const neck=new THREE.Mesh(new THREE.CylinderGeometry(.009,.012,.012,16), m.dark); neck.scale.z=.75; head.add(neck);
    const cradle=new THREE.Mesh(new THREE.BoxGeometry(.044,.006,.02), m.dark); cradle.position.y=.008; head.add(cradle);
    [-1,1].forEach(k=>{ const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.0025,.0025,.024,8), m.metal); bolt.position.set(k*.016,.01,0); head.add(bolt);
      const nut=new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.004,8), m.metal); nut.position.set(k*.016,.022,0); head.add(nut); });
    [-1,1].forEach(k=>{ const clamp=new THREE.Mesh(new THREE.BoxGeometry(.036,.006,.006), m.dark); clamp.position.set(0,.015,k*.0085); head.add(clamp); });

    /* ---- guarnitura: telaio venduto senza, CRANKSET con i soli punti dei pedali ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); g.add(cs);
    const ang=.5;
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([s,a,side])=>attach(cs,'pedal_'+side,V(Math.cos(a)*.17, Math.sin(a)*.17, s*.09)));

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }};
})();
