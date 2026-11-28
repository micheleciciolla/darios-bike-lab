/* Trek Madone SLR Gen 8: telaio aero in carbonio (solo telaio + forcella, senza trasmissione).
   Piantone inclinato e incavato, finestra IsoFlow passante, seatmast tozzo, raccordi ampi, frontale integrato. */
CUSTOM['telai/trek-madone-slr-gen-8'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const Zax=V(0,0,1);

    // estrude un profilo Kammtail (d = profondità nel piano di `lead`, w = larghezza) lungo una curva
    function sweep(pts, prof, mat, o={}){
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), n=o.n||30, K=o.k||24;
      const Z0=o.bin||Zax, lead=o.lead||V(1,0,0);
      const frame=t=>{ const T=cv.getTangentAt(t), B=Z0.clone().addScaledVector(T,-Z0.dot(T)).normalize();
        return {P:cv.getPointAt(t), T, B, N:new THREE.Vector3().crossVectors(T,B)}; };
      const sg=frame(.5).N.dot(lead)<0?-1:1, pos=[], idx=[], rings=[];
      for(let i=0;i<=n;i++){ const t=i/n, f=frame(t), p=prof(t), kam=p.k===undefined?1:p.k, ring=[];
        const P=f.P.clone(); if(p.off) P.addScaledVector(f.N,sg*p.off);
        for(let j=0;j<K;j++){ const a=2*Math.PI*j/K, c=Math.cos(a), sn=Math.sin(a);
          let u=p.d/2*c, v=p.w/2*sn;
          if(c<0&&kam){ v*=1-.3*kam*Math.pow(-c,1.5); u=Math.max(u,-p.d/2*(1-.18*kam)); }
          const q=P.clone().addScaledVector(f.N,sg*u).addScaledVector(f.B,v); ring.push(pos.length/3); pos.push(q.x,q.y,q.z); }
        rings.push({ring, P, T:f.T}); }
      const tri=(list,a,b,c)=>list.push(a,b,c);
      const side=[]; for(let i=0;i<n;i++) for(let j=0;j<K;j++){ const a=rings[i].ring[j], b=rings[i].ring[(j+1)%K], c=rings[i+1].ring[j], d=rings[i+1].ring[(j+1)%K]; tri(side,a,b,d); tri(side,a,d,c); }
      const P3=i=>V(pos[i*3],pos[i*3+1],pos[i*3+2]);
      const orient=(list,want)=>{ const [a,b,c]=list, nn=new THREE.Vector3().crossVectors(P3(b).sub(P3(a)),P3(c).sub(P3(a)));
        if(nn.dot(want)<0) for(let i=0;i<list.length;i+=3){ const t=list[i+1]; list[i+1]=list[i+2]; list[i+2]=t; } return list; };
      orient(side, P3(rings[0].ring[0]).sub(rings[0].P)); idx.push(...side);
      [[0,-1],[n,1]].forEach(([i,sgn])=>{ const r=rings[i], cap=[], c0=pos.length/3; pos.push(r.P.x,r.P.y,r.P.z);
        const dup=r.ring.map(k=>{ const id=pos.length/3; pos.push(pos[k*3],pos[k*3+1],pos[k*3+2]); return id; });
        for(let j=0;j<K;j++) tri(cap,c0,dup[j],dup[(j+1)%K]); idx.push(...orient(cap, r.T.clone().multiplyScalar(sgn))); });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      const mesh=new THREE.Mesh(geo,mat); g.add(mesh); return mesh;
    }
    // lastra piana nel piano XY (contorno 2D già in metri), spessa `w` in Z con bordi arrotondati
    function plate(shape, w, mat, bev=.004, segs=8){
      const geo=new THREE.ExtrudeGeometry(shape,{depth:Math.max(.002,w-2*bev), bevelEnabled:true, bevelThickness:bev, bevelSize:bev, bevelSegments:2, curveSegments:segs});
      geo.translate(0,0,-(w-2*bev)/2); geo.computeVertexNormals(); const me=new THREE.Mesh(geo,mat); g.add(me); return me; }
    const blob=(p,sx,sy,sz,mat,rz=0)=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat); b.scale.set(sx,sy,sz); b.position.copy(p); b.rotation.z=rz; g.add(b); return b; };
    const cylZ=(p,r,h,mat,open)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24,1,!!open),mat); c.rotation.x=Math.PI/2; c.position.copy(p); g.add(c); return c; };
    const ip=(a,b,t)=>a+(b-a)*t, sm=t=>t*t*(3-2*t);
    const unit=(p,q)=>new THREE.Vector3().subVectors(q,p).normalize();
    const perp=a=>V(-a.y,a.x);                      // normale 2D a sinistra di a
    const meet=(P,a,Q,b)=>{ const den=a.x*b.y-a.y*b.x, t=((Q.x-P.x)*b.y-(Q.y-P.y)*b.x)/den; return P.clone().addScaledVector(a,t); };
    // raccordo concavo nell'angolo interno C0 tra due bordi (a, b = direzioni dei bordi uscenti), raggio tangente R;
    // il contorno è spostato dentro i tubi dello smusso, `inn` = punto interno che chiude la sagoma
    function web(C0, a, b, R, w, inn){
      const bev=w*.36, e=bev+.003, th=Math.acos(Math.max(-1,Math.min(1,a.dot(b)))), bis=a.clone().add(b).normalize();
      const na=b.clone().addScaledVector(a,-a.dot(b)).normalize().negate(), nb=a.clone().addScaledVector(b,-a.dot(b)).normalize().negate();
      const C=meet(C0.clone().addScaledVector(na,e),a,C0.clone().addScaledVector(nb,e),b);
      const O=C.clone().addScaledVector(bis,R/Math.cos(th/2)), rho=R*Math.tan(th/2);
      const A=C.clone().addScaledVector(a,R), B=C.clone().addScaledVector(b,R), in0=inn||C.clone().addScaledVector(bis,-.012);
      let fa=Math.atan2(A.y-O.y,A.x-O.x), fb=Math.atan2(B.y-O.y,B.x-O.x), df=fb-fa;
      while(df>Math.PI) df-=2*Math.PI; while(df<-Math.PI) df+=2*Math.PI;
      const Ai=A.clone().addScaledVector(na,.008), Bi=B.clone().addScaledVector(nb,.008);
      const sh=new THREE.Shape(); sh.moveTo(in0.x,in0.y); sh.lineTo(Ai.x,Ai.y);
      for(let i=0;i<=10;i++){ const f=fa+df*i/10; sh.lineTo(O.x+rho*Math.cos(f),O.y+rho*Math.sin(f)); }
      sh.lineTo(Bi.x,Bi.y);
      plate(sh,w,F,bev);
    }

    // assi: piantone inclinato di 3,5° in più della linea sella (dir2), avanti perpendicolare (fw2), sterzo verso il basso (ax)
    const L=G.seat.distanceTo(G.bb), dir=unit(G.bb,G.seat);
    const top=G.bb.clone().addScaledVector(dir,L+G.post);  // punto sella del telaio generico
    const rot=3.5*Math.PI/180, dir2=V(dir.x*Math.cos(rot)-dir.y*Math.sin(rot), dir.x*Math.sin(rot)+dir.y*Math.cos(rot)), fw2=V(dir2.y,-dir2.x);
    const ST=(sv,f)=>G.bb.clone().addScaledVector(dir2,sv).addScaledVector(fw2,f);
    const ax=unit(G.headT,G.headB), HT=t=>G.headT.clone().addScaledVector(ax,t);
    const sJ=L-.075, J=ST(sJ,0);           // nodo piantone / orizzontale / foderi
    const sA=sJ-.18;                       // fondo della finestra IsoFlow
    const bbm=G.bb;

    // scatola del movimento: guscio Ø46 con sede cuscinetti
    cylZ(bbm,.023,.085,F,true);
    [-1,1].forEach(z=>{ const r=new THREE.Mesh(new THREE.RingGeometry(.0155,.023,32),F); r.position.set(bbm.x,bbm.y,z*.0425); if(z<0) r.rotation.y=Math.PI; g.add(r); });
    const bore=new THREE.Mesh(new THREE.CylinderGeometry(.0155,.0155,.085,24,1,true), m.rotor); bore.rotation.x=Math.PI/2; bore.position.copy(bbm); g.add(bore);
    blob(bbm.clone().add(V(.004,.012)),.032,.028,.034,F);

    // sterzo: corda 58 mm, largo 35 mm; la testa è coperta dal naso dell'orizzontale (niente tappo sporgente)
    const htLen=G.headT.distanceTo(G.headB)+.012;
    sweep([HT(.004),HT(htLen*.5),HT(htLen)], t=>({d:.06-.004*Math.sin(Math.PI*t), w:.035-.004*Math.sin(Math.PI*t)+.003*t, k:.8}), F, {lead:V(1,0,0), n:20});
    // testa forcella a filo del bordo basso dello sterzo, stessa corda
    const cc=HT(htLen-.014);
    sweep([cc.clone().add(V(0,0,-.052)), cc.clone(), cc.clone().add(V(0,0,.052))], t=>({d:.058, w:.028-.006*Math.pow(Math.abs(2*t-1),2), k:.8}), F, {lead:V(1,0,0), bin:V(0,1,0), n:10});

    // orizzontale leggermente arcuato, alto 45 mm davanti e 30 mm dietro; il naso copre la testa dello sterzo
    const Hn=G.headT.clone().add(V(.014,-.0215)), Jt=ST(sJ,-.004), aT=unit(Jt,Hn), nT=perp(aT);
    const Tm=lerp(Jt,Hn,.5).addScaledVector(nT,.007);
    sweep([Jt, lerp(Jt,Tm,.5).addScaledVector(nT,.002), Tm, lerp(Tm,Hn,.5).addScaledVector(nT,.002), Hn],
      t=>({d:ip(.03,.045,sm(t)), w:ip(.025,.034,t), k:.9}), F, {lead:V(0,1,0), n:36});
    blob(Hn.clone().add(V(.004,0)),.012,.0225,.0165,F);     // naso arrotondato

    // seatmast tozzo (corda 52 mm) che sale ~9 cm sopra l'orizzontale, testa tagliata piatta
    const mTop=sJ+.11;
    sweep([ST(sJ-.01,-.002), ST(sJ+.05,0), ST(mTop,0)], t=>({d:ip(.06,.052,Math.min(1,t*2)), w:ip(.027,.022,t), k:.85}), F, {lead:fw2, n:16});
    // cappuccio del seatmast e testa reggisella (tecnici) fino al punto sella
    sweep([ST(mTop-.012,0), ST(mTop+.004,0)], ()=>({d:.054,w:.0245,k:.85}), m.dark, {lead:fw2, n:3});
    const mt=ST(mTop+.004,.004), tp=top.clone();
    sweep([mt, tp], t=>({d:ip(.034,.026,t),w:.016,k:.6}), m.dark, {lead:V(1,0,0), n:4});
    const head=new THREE.Mesh(new THREE.BoxGeometry(.04,.012,.024), m.dark); head.position.copy(tp).add(V(0,.006)); g.add(head);

    // nodo IsoFlow: lastra con finestra passante 35 mm (estremità tonde); davanti il piantone, dietro il montante dei foderi
    const so=new THREE.Shape(), Pq=(f,sv)=>ST(sv,f);
    const mv=(f,sv)=>{ const p=Pq(f,sv); so.moveTo(p.x,p.y); }, ln=(f,sv)=>{ const p=Pq(f,sv); so.lineTo(p.x,p.y); };
    const qd=(cf,cs,f,sv)=>{ const c=Pq(cf,cs), p=Pq(f,sv); so.quadraticCurveTo(c.x,c.y,p.x,p.y); };
    mv(.02,sA-.05); qd(.031,sA-.025,.031,sA); ln(.031,sJ-.04); qd(.031,sJ+.0,.02,sJ+.03);
    ln(-.02,sJ+.03); qd(-.042,sJ-.005,-.042,sJ-.04); ln(-.042,sA); qd(-.042,sA-.025,-.02,sA-.05); ln(.02,sA-.05);
    const hw=.0175, hf=-.0125, hb=sA+hw, ht=sJ-.025-hw, hole=new THREE.Path();
    const c1=Pq(hf,ht), c0=Pq(hf,hb), ang0=Math.atan2(fw2.y,fw2.x);
    hole.absarc(c1.x,c1.y,hw,ang0,ang0+Math.PI,false); hole.absarc(c0.x,c0.y,hw,ang0+Math.PI,ang0+2*Math.PI,false);
    so.holes.push(hole);
    plate(so,.03,F,.005,10);

    // piantone basso pieno (corda 48 mm) con il bordo posteriore incavato attorno alla ruota
    const bump=t=>t<.15||t>.8?0:Math.sin(Math.PI*(t-.15)/.65);
    sweep([ST(.012,0), ST((sA-.04)/2,0), ST(sA-.03,-.003)], t=>{ const b=bump(t); return {d:ip(.05,.046,t)-.013*b, off:.0065*b, w:ip(.034,.029,t), k:.75}; }, F, {lead:fw2, n:24});

    // obliquo Kammtail 55 x 34 mm, molto svasato sullo sterzo e sul movimento
    const D1=HT(htLen*.55).add(V(-.012,0)), D2=bbm.clone().add(V(.016,.016)), aD=unit(D1,D2), nD=perp(aD).negate();
    sweep([D1, lerp(D1,D2,.5), D2],
      t=>{ const f=t<.22? 1-t/.22 : 0, e=t>.86? (t-.86)/.14 : 0; return {d:.055+.035*f*f+.008*e, off:-.014*f*f, w:.032+.004*f+.006*e, k:.9}; },
      F, {lead:V(1,-1,0), n:30});

    // raccordi ampi negli angoli interni del triangolo anteriore
    const tIn=Jt.clone().addScaledVector(nT,-.0155), sF=ST(sJ,.031);
    web(meet(tIn,aT,sF,dir2.clone().negate()), aT, dir2.clone().negate(), .1, .024);          // orizzontale / piantone
    const hIn=Hn.clone().addScaledVector(nT,-.0185), dIn=lerp(D1,D2,.3).addScaledVector(nD,.0275);
    const aTb=aT.clone().negate(); web(meet(hIn,aTb,dIn,aD), aTb, aD, .11, .024, HT(htLen*.4).add(V(-.012,0)));              // orizzontale / obliquo dietro lo sterzo
    const bIn=ST(.12,.0235), dB=lerp(D1,D2,.8).addScaledVector(nD,.0275), aDb=aD.clone().negate();
    web(meet(dB,aDb,bIn,dir2), aDb, dir2, .045, .028);                                            // obliquo / piantone sul movimento
    const mF=ST(sJ+.05,.026), tTop=Jt.clone().addScaledVector(nT,.015);
    web(meet(tTop,aT,mF,dir2), aT, dir2, .028, .022);                                            // seatmast / orizzontale (sopra)

    [-1,1].forEach(z=>{
      // foderi bassi alti 30 mm al movimento, rastremati a 16 mm al forcellino
      const cs0=bbm.clone().add(V(-.022,-.002,z*.032)), cs1=G.rear.clone().add(V(.018,.002,z*.062));
      sweep([cs0,lerp(cs0,cs1,.4).add(V(0,0,z*.006)),cs1], t=>({d:ip(.032,.016,Math.pow(t,.7)), w:ip(.022,.013,t), k:.3}), F, {lead:V(0,1,0), n:18});
      // foderi alti sottili che entrano nel montante posteriore della finestra IsoFlow
      const ss0=ST(sJ-.03,-.036).add(V(0,0,z*.011)), ss1=G.rear.clone().add(V(.012,.016,z*.062));
      sweep([ss0, lerp(ss0,ss1,.5).add(V(0,0,z*.004)), ss1], t=>({d:ip(.017,.011,Math.pow(t,.5)), w:ip(.013,.01,t), k:.3}), F, {lead:V(-1,1,0), n:16});
      // forcellino posteriore piccolo con foro per perno passante 12 mm
      const dp=G.rear.clone().add(V(.004,.004,z*.064));
      cylZ(dp,.015,.008,F); blob(dp.clone().add(V(.014,.008)),.016,.011,.004,F,.6);
      cylZ(V(G.rear.x,G.rear.y,z*.064),.006,.0105,m.dark);
      // forcella: steli aero dritti, corda 55 mm alla testa e 28 mm in punta, punta arrotondata attorno al perno
      const b0=HT(htLen-.012).add(V(0,0,z*.05)), b1=G.front.clone().add(V(0,-.008,z*.052)).addScaledVector(unit(G.front,G.headB),-.002);
      sweep([b0, lerp(b0,b1,.5), b1], t=>({d:t<.12? ip(.056,.044,t/.12) : ip(.044,.028,(t-.12)/.88), w:ip(.024,.016,t), k:.8}), F, {lead:V(1,0,0), n:24});
      blob(b1.clone().add(V(0,0,0)),.014,.01,.008,F);
      cylZ(V(G.front.x,G.front.y,z*.055),.0055,.006,m.dark);
    });
    // forcellino cambio sul lato trasmissione
    const hg=new THREE.Mesh(new THREE.BoxGeometry(.012,.032,.004), m.dark); hg.position.copy(G.rear).add(V(-.008,-.022,.071)); hg.rotation.z=-.25; g.add(hg);
    cylZ(G.rear.clone().add(V(-.012,-.034,.072)),.004,.005,m.metal);
    // attacchi flat mount dei freni a disco (lato sinistro)
    const fm=new THREE.Mesh(new THREE.BoxGeometry(.045,.012,.014),F); fm.position.copy(lerp(G.rear,bbm,.12)).add(V(0,.018,-.06)); fm.rotation.z=Math.atan2(bbm.y-G.rear.y,bbm.x-G.rear.x); g.add(fm);
    const fm2=new THREE.Mesh(new THREE.BoxGeometry(.012,.04,.012),F); fm2.position.copy(G.front).add(V(-.016,.045,-.054)); g.add(fm2);

    // gruppo CRANKSET vuoto (telaio venduto senza guarnitura) con i punti dei pedali
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const a=.5; [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>attach(cs,'pedal_'+side,V(Math.cos(ang)*.17,Math.sin(ang)*.17,sd*.09)));
    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }
};
