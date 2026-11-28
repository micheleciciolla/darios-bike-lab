/* Cannondale SuperSix EVO LAB71: telaio in carbonio con tubi a profilo tronco (Kamm), cannotto rastremato a filo della forcella,
   piantone curvo con albero aero sopra gli obliqui ribassati, foderi bassi alti, scatola movimento a vista col foro passante. Solo telaio. */
CUSTOM['telai/cannondale-supersix-evo-lab71'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.12, roughness:.2}), G=geom(type);
    const add=o=>{ g.add(o); return o; };
    const sm=(t,a,b)=>{ const x=Math.min(1,Math.max(0,(t-a)/(b-a))); return x*x*(3-2*x); };
    const sub=(a,b)=>new THREE.Vector3().subVectors(a,b);

    // Tubo estruso lungo una curva; prof(t,p) -> {a: semi-profondità nel piano, b: semi-larghezza in Z, e: superellisse, k: taglio Kamm in coda}
    function sweep(pts, prof, mat, lead, n=32, seg=24){
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), pos=[], idx=[], rings=[];
      for(let i=0;i<=n;i++){
        const t=i/n, p=cv.getPointAt(t), T=cv.getTangentAt(t);
        const B=V(0,0,1).addScaledVector(T,-T.z).normalize(), N=new THREE.Vector3().crossVectors(B,T).normalize();
        const sg=N.dot(lead)>=0?1:-1, P=prof(t,p), e=P.e||2, k=P.k===undefined?1:P.k, ring=[];
        for(let j=0;j<seg;j++){
          const th=j/seg*Math.PI*2, c=Math.cos(th), sn=Math.sin(th);
          let cu=Math.sign(c)*Math.pow(Math.abs(c),2/e); const su=Math.sign(sn)*Math.pow(Math.abs(sn),2/e);
          if(cu<-k) cu=-k;
          ring.push(p.clone().addScaledVector(N,sg*P.a*cu).addScaledVector(B,P.b*su));
        }
        rings.push({p,T,ring});
      }
      const r0=rings[0], ccw=new THREE.Vector3().crossVectors(sub(r0.ring[0],r0.p), sub(r0.ring[seg>>2],r0.p)).dot(r0.T)>0;
      const tri=(a,b,c)=>ccw? idx.push(a,b,c) : idx.push(a,c,b);
      rings.forEach(r=>r.ring.forEach(q=>pos.push(q.x,q.y,q.z)));
      for(let i=0;i<n;i++) for(let j=0;j<seg;j++){ const a=i*seg+j, b=i*seg+(j+1)%seg, c=a+seg, d=b+seg; tri(a,b,c); tri(b,d,c); }
      [0,n].forEach((k,ki)=>{ const base=pos.length/3, r=rings[k]; pos.push(r.p.x,r.p.y,r.p.z);
        r.ring.forEach(q=>pos.push(q.x,q.y,q.z));
        for(let j=0;j<seg;j++){ const a=base+1+j, b=base+1+(j+1)%seg; ki? tri(base,a,b) : tri(base,b,a); } });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      return add(new THREE.Mesh(geo,mat));
    }
    // Raccordo nel piano laterale tra due tubi: dA,dB direzioni dall'apice, hA,hB semi-profondità, R raggio interno;
    // s0>0 taglia la punta a s0 dall'apice (per lasciare libero il foro del movimento)
    function fillet(apex, dA, hA, dB, hB, R, w, z=0, s0=0){
      dA=dA.clone().setZ(0).normalize(); dB=dB.clone().setZ(0).normalize();
      const nA=dB.clone().addScaledVector(dA,-dA.dot(dB)).normalize(), nB=dA.clone().addScaledVector(dB,-dA.dot(dB)).normalize();
      const sA=hA-.004+R, sB=hB-.004+R, det=nA.x*nB.y-nA.y*nB.x;
      const c=V(apex.x+(sA*nB.y-sB*nA.y)/det, apex.y+(nA.x*sB-nB.x*sA)/det);
      const TA=c.clone().addScaledVector(nA,-R), TB=c.clone().addScaledVector(nB,-R);
      const PA=apex.clone().addScaledVector(dA,sub(TA,apex).dot(dA)+.004), PB=apex.clone().addScaledVector(dB,sub(TB,apex).dot(dB)+.004);
      const a0=Math.atan2(TA.y-c.y,TA.x-c.x); let da=Math.atan2(TB.y-c.y,TB.x-c.x)-a0;
      while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI;
      const QA=apex.clone().addScaledVector(dA,s0), QB=apex.clone().addScaledVector(dB,s0);
      const sh=new THREE.Shape(); sh.moveTo(QA.x,QA.y); sh.lineTo(PA.x,PA.y); sh.lineTo(TA.x+dA.x*.004,TA.y+dA.y*.004);
      for(let i=0;i<=14;i++){ const an=a0+da*i/14; sh.lineTo(c.x+Math.cos(an)*R, c.y+Math.sin(an)*R); }
      sh.lineTo(TB.x+dB.x*.004,TB.y+dB.y*.004); sh.lineTo(PB.x,PB.y); sh.lineTo(QB.x,QB.y); sh.lineTo(QA.x,QA.y);
      const bv=Math.min(.006,w*.2), geo=new THREE.ExtrudeGeometry(sh,{depth:w-2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv*.5, bevelSegments:3, curveSegments:8});
      geo.translate(0,0,z-(w-2*bv)/2); return add(new THREE.Mesh(geo,F));
    }
    const blob=(p,sx,sy,sz,mat,rz=0)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(1,22,16),mat); o.position.copy(p); o.scale.set(sx,sy,sz); o.rotation.z=rz; return add(o); };
    const cyl=(p,r,len,mat,segs=20)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,segs),mat); o.rotation.x=Math.PI/2; o.position.copy(p); return add(o); };
    const plate=(pts,dep,mat,pos,z)=>{ const sh=new THREE.Shape(); sh.moveTo(pts[0][0],pts[0][1]); pts.slice(1).forEach(([x,y])=>sh.lineTo(x,y));
      const bv=Math.min(.0015,dep*.25), geo=new THREE.ExtrudeGeometry(sh,{depth:dep-2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv, bevelSegments:2});
      geo.translate(0,0,-(dep-2*bv)/2); const o=new THREE.Mesh(geo,mat); o.position.set(pos.x,pos.y,z); return add(o); };

    const bb=G.bb, rear=G.rear, front=G.front, hT=G.headT;
    const HOLE=.0215, SHELL=.045, s0=.033;                         // scatola movimento: foro passante e diametro esterno

    /* ---- asse sterzo: passa dal cannotto, il mozzo anteriore 1 cm davanti (avancorsa della forcella) ---- */
    const f=sub(front,hT), phi=Math.atan2(-f.y,f.x), th=phi+Math.asin(.01/f.length());
    const d=V(Math.cos(th),-Math.sin(th));                       // verso il basso lungo l'asse
    const hLen=(hT.y-G.headB.y)/Math.sin(th)+.008;               // cannotto ~155 mm
    const onHead=t=>hT.clone().addScaledVector(d,t*hLen), hBot=onHead(1);

    /* ---- piantone: dal movimento al reggisella, curvo in avanti in basso, albero aero sopra gli obliqui ---- */
    const sdir0=sub(G.seat,bb).normalize(), A=G.seat.clone().addScaledVector(sdir0,G.post).add(V(0,.03));   // punto sellino (come il generico)
    const Ptop=V(A.x-.016,A.y-.042);                             // cima del reggisella, sotto il morsetto
    const u=sub(Ptop,bb).normalize(), fw=V(u.y,-u.x);
    const onLine=y=>bb.clone().addScaledVector(u,(y-bb.y)/u.y);
    const jY=hT.y-.1, J=onLine(jY), S=onLine(jY-.125), mastTop=onLine(jY+.024);   // obliqui 12 cm sotto l'orizzontale
    const hS=S.y-.05-bb.y;
    const stPts=[bb.clone().addScaledVector(u,s0), onLine(bb.y+hS*.3).addScaledVector(fw,.012), onLine(bb.y+hS*.62).addScaledVector(fw,.012), onLine(bb.y+hS).addScaledVector(fw,.004), S, J, mastTop];
    const stCv=new THREE.CatmullRomCurve3(stPts,false,'centripetal');
    const stA=y=>.0172+.0048*(1-sm(y,bb.y+.04,bb.y+.13))+.0078*sm(y,S.y-.07,S.y+.005);   // 44 mm in basso, 34 a metà, 50 nell'albero
    sweep(stPts, (t,p)=>({a:stA(p.y), b:.0135+.013*(1-sm(p.y,bb.y+.03,bb.y+.12))+.0015*sm(p.y,S.y-.05,S.y), e:2.3, k:.62}), F, fw, 40);
    const stAt=y=>{ let lo=0,hi=1; for(let i=0;i<30;i++){ const mi=(lo+hi)/2; stCv.getPointAt(mi).y<y? lo=mi : hi=mi; } return lo; };
    const stTan=y=>stCv.getTangentAt(stAt(y));

    /* ---- reggisella aero a D (nero, 45 mm) e testa del morsetto ---- */
    sweep([mastTop.clone().addScaledVector(u,-.04), Ptop], t=>({a:.0225-.0015*t, b:.0122, e:2.5, k:.55}), m.dark, fw, 8);
    blob(Ptop.clone().add(V(.004,.012)), .028, .012, .016, m.dark);
    const cr=new THREE.Mesh(new THREE.BoxGeometry(.06,.01,.034), m.dark); cr.position.set(A.x-.002,A.y-.022,0); g.add(cr);
    [-1,1].forEach(sd=>{ const pl=new THREE.Mesh(new THREE.BoxGeometry(.052,.012,.005), m.dark); pl.position.set(A.x-.002,A.y-.012,sd*.016); g.add(pl); });
    cyl(V(Ptop.x+.004,Ptop.y+.012), .006, .038, m.metal, 10);

    /* ---- cannotto: rastremato (60 mm in cima, 75 mm in basso), muso tondo e coda tronca, continua nella testa forcella ---- */
    const hTop=hT.clone().addScaledVector(d,-.009), hEnd=hBot.clone().addScaledVector(d,.05), hL=hLen+.059;
    const hA=y=>.030+.0075*sm(y,.01,hLen), crA=y=>hA(y)-.0085*sm(y,hLen+.004,hLen+.05);   // crA: anche la testa forcella
    sweep([hTop, onHead(.5), hBot, hEnd], t=>{ const y=t*hL-.009; return {a:crA(y)-.0012*(1-sm(y,-.009,.003)), b:.0195+.0075*sm(y,.02,hLen)+.004*sm(y,hLen,hLen+.045), e:2.4, k:.74}; }, F, V(1,0,0), 26);
    sweep([hTop.clone().addScaledVector(d,-.0025), hTop.clone().addScaledVector(d,.001)], ()=>({a:.026, b:.017, e:2.6, k:.72}), m.dark, V(1,0,0), 2);   // anello coperchio

    /* ---- orizzontale: sottile, in discesa verso il nodo sella, a filo in cima al cannotto; sporge un poco dietro il piantone ---- */
    const Hj=onHead(.15), tD=sub(Hj,J).normalize(), J0=J.clone().addScaledVector(tD,-.012);
    sweep([J0, J, lerp(J,Hj,.6), Hj], t=>({a:.0158+.011*sm(t,.62,1), b:.0135+.006*sm(t,.6,1), e:2.6}), F, V(0,1,0), 30);
    blob(J0, .012, .0158, .0135, F, Math.atan2(tD.y,tD.x));                  // coda arrotondata dietro il piantone

    /* ---- obliquo: profondo 50 mm, più grande sul cannotto, si allarga in Z sul movimento ---- */
    const Hd=onHead(.78), dDT=sub(Hd,bb).normalize(), D0=bb.clone().addScaledVector(dDT,s0+.002), dtN=V(dDT.y,-dDT.x);
    sweep([Hd, lerp(Hd,D0,.5), D0], t=>({a:.0335+.012*(1-sm(t,0,.25))+.001*sm(t,.8,1), b:.019+.003*(1-sm(t,0,.3))+.014*sm(t,.6,1), e:2.3, k:.65}), F, dtN, 36);

    /* ---- raccordi interni ampi ---- */
    // muso unico: orizzontale -> cannotto -> obliquo con due curve ampie sui bordi interni
    { const Qc=J.clone().add(Hj).add(D0).multiplyScalar(1/3);
      const isect=(p1,d1,p2,d2)=>{ const den=d1.x*d2.y-d1.y*d2.x, w=sub(p2,p1); return p1.clone().addScaledVector(d1,(w.x*d2.y-w.y*d2.x)/den); };
      const nIn=(dir,from)=>{ const n=V(-dir.y,dir.x); return n.dot(sub(Qc,from))<0? n.negate() : n; };
      const tB=tD.clone().negate(), nT=nIn(tB,Hj), nH=nIn(d,hT), nD=nIn(dDT,Hd);
      const Tl=Hj.clone().addScaledVector(nT,.022), Hl=hT.clone().addScaledVector(nH,.019), Dl=Hd.clone().addScaledVector(nD,.024);
      const C1=isect(Tl,tB,Hl,d), C2=isect(Hl,d,Dl,dDT.clone().negate());
      const P1=C1.clone().addScaledVector(tB,.05), P4=C2.clone().addScaledVector(dDT,-.06);
      const cb=(p0,p1,p2,p3,n)=>Array.from({length:n+1},(_,i)=>{ const t=i/n, u=1-t; return p0.clone().multiplyScalar(u*u*u).addScaledVector(p1,3*u*u*t).addScaledVector(p2,3*u*t*t).addScaledVector(p3,t*t*t); });
      const pts=[...cb(P1,C1,C2,P4,24), P4.clone().addScaledVector(nD,-.022), Hd, Hj, P1.clone().addScaledVector(nT,-.018)];
      const sh=new THREE.Shape(); sh.moveTo(pts[0].x,pts[0].y); pts.slice(1).forEach(q=>sh.lineTo(q.x,q.y));
      const geo=new THREE.ExtrudeGeometry(sh,{depth:.022, bevelEnabled:true, bevelThickness:.006, bevelSize:.003, bevelSegments:3}); geo.translate(0,0,-.011);
      add(new THREE.Mesh(geo,F)); }
    fillet(J, tD, .0158, stTan(J.y).negate(), .024, .035, .024);              // nodo sella (angolo interno arrotondato)
    // U sopra il movimento fra obliquo e piantone curvo
    const stL=sub(stCv.getPointAt(stAt(bb.y+.13)).addScaledVector(fw,.008),bb).normalize();
    fillet(bb, dDT, .021, stL, .012, .064, .03, 0, s0);
    fillet(bb, sub(rear,bb), .02, stTan(bb.y+.045), .013, .022, .044, 0, s0);     // foderi bassi / piantone

    /* ---- obliqui posteriori: ribassati, 30 mm sul piantone con ampio raccordo, leggermente concavi ---- */
    const dSS=sub(rear,S).normalize(), nSS=V(-dSS.y,dSS.x);
    fillet(S, dSS, .0105, stTan(S.y), .0155, .04, .026);                         // sopra
    fillet(S, dSS, .0105, stTan(S.y).negate(), .012, .022, .026);                 // sotto
    [-1,1].forEach(sd=>{
      const R=V(rear.x,rear.y,sd*.064), mid=lerp(S,R,.45).addScaledVector(nSS,-.008);
      sweep([V(S.x-.004,S.y,sd*.013), V(mid.x,mid.y,sd*.046), V(R.x+.014,R.y+.018,R.z)],
        t=>({a:.0075+.0025*(1-t)+.0055*(1-sm(t,0,.3)), b:.0068+.002*(1-t)+.002*(1-sm(t,0,.2)), e:2.6}), F, nSS, 28, 16);
      // foderi bassi: alti 36 mm al movimento, 20 mm al forcellino, quasi dritti
      const c0=bb.clone().addScaledVector(sub(rear,bb).normalize(),s0-.004), cm=lerp(bb,rear,.42);
      sweep([V(c0.x,c0.y,sd*.03), V(cm.x,cm.y-.003,sd*.056), V(R.x+.024,R.y+.003,R.z)],
        t=>({a:.0205-.0095*sm(t,0,1), b:.0125-.0045*t, e:2.6}), F, V(0,1,0), 24, 16);
      // forcellino: piastra che scende sotto la linea dei foderi
      plate([[.04,.024],[.044,.002],[.026,-.014],[.008,-.024],[-.008,-.022],[-.016,-.01],[-.014,.008],[-.004,.02],[.014,.028]], .007, F, R, R.z);
    });
    // gancio cambio (alluminio nero): scende 3 cm sotto il perno, lato trasmissione
    plate([[.01,.008],[.012,-.01],[.006,-.026],[-.002,-.036],[-.012,-.038],[-.018,-.03],[-.014,-.014],[-.01,.004],[0,.012]], .005, m.dark, rear, .0715);
    cyl(V(rear.x-.007,rear.y-.03,.072), .0042, .011, m.metal, 10);
    cyl(rear, .006, .146, m.dark, 12);                                          // perno passante

    /* ---- movimento centrale: scatola tonda (90 mm) con foro passante e calotte nere ---- */
    { const sh=new THREE.Shape(); sh.absarc(0,0,SHELL,0,Math.PI*2,false); const h=new THREE.Path(); h.absarc(0,0,HOLE,0,Math.PI*2,true); sh.holes.push(h);
      const geo=new THREE.ExtrudeGeometry(sh,{depth:.074, bevelEnabled:true, bevelThickness:.004, bevelSize:.004, bevelSegments:3, curveSegments:30});
      geo.translate(0,0,-.037); const o=new THREE.Mesh(geo,F); o.position.copy(bb); add(o);
      [-1,1].forEach(sd=>{ const r=new THREE.Shape(); r.absarc(0,0,HOLE+.0045,0,Math.PI*2,false); const rh=new THREE.Path(); rh.absarc(0,0,HOLE-.001,0,Math.PI*2,true); r.holes.push(rh);
        const rg=new THREE.ExtrudeGeometry(r,{depth:.004, bevelEnabled:false, curveSegments:32}); rg.translate(0,0,sd>0? .041 : -.045);
        const ro=new THREE.Mesh(rg,m.dark); ro.position.copy(bb); add(ro); }); }

    /* ---- forcella: testa a filo del cannotto, lame dritte e profonde (45 -> 30 mm), forcellini piatti ---- */
    const bl=sub(front,hBot), bdir=bl.clone().normalize(), tip=front.clone().addScaledVector(bdir,.012), blLen=hBot.distanceTo(tip);
    [-1,1].forEach(sd=>{
      const pz=t=>sd*(.0145+.0415*sm(t,.1,.42));
      const P=[0,.18,.5,1].map(t=>{ const p=lerp(hBot,tip,t); p.z=pz(t); return p; });
      sweep(P, t=>{ const x=t*blLen; return {a:x<.05? crA(hLen+x)-.0012 : .0278-.0128*sm(x,.05,blLen), b:.0125-.0035*sm(t,.2,1), e:2.3, k:.74-.12*sm(t,.1,.4)}; }, F, V(1,0,0), 28, 18);
    });
    cyl(front, .006, .118, m.dark, 12);                                         // perno passante (dentro le lame)

    /* ---- guarnitura: telaio venduto senza, CRANKSET con i soli punti dei pedali ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); g.add(cs);
    const ang=.5;
    [[1,ang,'R'],[-1,ang+Math.PI,'L']].forEach(([sd,a,side])=>attach(cs,'pedal_'+side,V(Math.cos(a)*.17, Math.sin(a)*.17, sd*.09)));

    attach(g,'wheel_rear',rear); attach(g,'wheel_front',front);
    attach(g,'saddle',A);
    attach(g,'stem',hT.clone().add(V(0,.03)));
    return g;
  }
};
