/* Cannondale SuperSix EVO LAB71: telaio in carbonio con tubi a profilo tronco (Kamm), cannotto alto e rastremato,
   raccordi molto ampi, piantone curvo attorno alla ruota, foderi bassi alti e dritti, reggisella a D. Solo telaio. */
CUSTOM['telai/cannondale-supersix-evo-lab71'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.12, roughness:.2}), G=geom(type);
    const add=o=>{ g.add(o); return o; };
    const sm=(t,a,b)=>{ const x=Math.min(1,Math.max(0,(t-a)/(b-a))); return x*x*(3-2*x); };
    const sub=(a,b)=>new THREE.Vector3().subVectors(a,b);

    // Tubo estruso lungo una curva; prof(t) -> {a: semi-profondità nel piano, b: semi-larghezza in Z, e: superellisse, k: taglio Kamm in coda}
    function sweep(pts, prof, mat, lead, n=32, seg=24){
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), pos=[], idx=[], rings=[];
      for(let i=0;i<=n;i++){
        const t=i/n, p=cv.getPointAt(t), T=cv.getTangentAt(t);
        const B=V(0,0,1).addScaledVector(T,-T.z).normalize(), N=new THREE.Vector3().crossVectors(B,T).normalize();
        const sg=N.dot(lead)>=0?1:-1, P=prof(t), e=P.e||2, k=P.k===undefined?1:P.k, ring=[];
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
    // Raccordo nel piano laterale tra due tubi: dA,dB direzioni dall'apice lungo gli assi, hA,hB semi-profondità, R raggio interno
    function fillet(apex, dA, hA, dB, hB, R, w, z=0){
      dA=dA.clone().setZ(0).normalize(); dB=dB.clone().setZ(0).normalize();
      const nA=dB.clone().addScaledVector(dA,-dA.dot(dB)).normalize(), nB=dA.clone().addScaledVector(dB,-dA.dot(dB)).normalize();
      const sA=hA-.002+R, sB=hB-.002+R, det=nA.x*nB.y-nA.y*nB.x;
      const c=V(apex.x+(sA*nB.y-sB*nA.y)/det, apex.y+(nA.x*sB-nB.x*sA)/det);
      const TA=c.clone().addScaledVector(nA,-R), TB=c.clone().addScaledVector(nB,-R);
      const PA=apex.clone().addScaledVector(dA,sub(TA,apex).dot(dA)+.004), PB=apex.clone().addScaledVector(dB,sub(TB,apex).dot(dB)+.004);
      const a0=Math.atan2(TA.y-c.y,TA.x-c.x); let da=Math.atan2(TB.y-c.y,TB.x-c.x)-a0;
      while(da>Math.PI) da-=2*Math.PI; while(da<-Math.PI) da+=2*Math.PI;
      const sh=new THREE.Shape(); sh.moveTo(apex.x,apex.y); sh.lineTo(PA.x,PA.y); sh.lineTo(TA.x+dA.x*.004,TA.y+dA.y*.004);
      for(let i=0;i<=14;i++){ const an=a0+da*i/14; sh.lineTo(c.x+Math.cos(an)*R, c.y+Math.sin(an)*R); }
      sh.lineTo(TB.x+dB.x*.004,TB.y+dB.y*.004); sh.lineTo(PB.x,PB.y); sh.lineTo(apex.x,apex.y);
      const bv=Math.min(.004,w*.2), geo=new THREE.ExtrudeGeometry(sh,{depth:w-2*bv, bevelEnabled:true, bevelThickness:bv, bevelSize:bv*.5, bevelSegments:3, curveSegments:8});
      geo.translate(0,0,z-(w-2*bv)/2); return add(new THREE.Mesh(geo,F));
    }
    const blob=(p,sx,sy,sz,mat,rz=0)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(1,22,16),mat); o.position.copy(p); o.scale.set(sx,sy,sz); o.rotation.z=rz; return add(o); };
    const cyl=(p,r,len,mat,segs=20)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,segs),mat); o.rotation.x=Math.PI/2; o.position.copy(p); return add(o); };

    const bb=G.bb, rear=G.rear, front=G.front, hT=G.headT;

    /* ---- asse sterzo: passa dal cannotto, il mozzo anteriore 1 cm davanti (avancorsa della forcella) ---- */
    const f=sub(front,hT), phi=Math.atan2(-f.y,f.x), th=phi+Math.asin(.01/f.length());
    const d=V(Math.cos(th),-Math.sin(th));                       // verso il basso lungo l'asse
    const hLen=(hT.y-G.headB.y)/Math.sin(th)+.008;               // cannotto ~155 mm
    const onHead=t=>hT.clone().addScaledVector(d,t*hLen), hBot=onHead(1);

    /* ---- piantone: dal movimento al reggisella, inclinato all'indietro e curvo in basso ---- */
    const sdir0=sub(G.seat,bb).normalize(), A=G.seat.clone().addScaledVector(sdir0,G.post).add(V(0,.03));   // punto sellino (come il generico)
    const Ptop=V(A.x-.016,A.y-.042);                             // cima del reggisella, sotto il morsetto
    const u=sub(Ptop,bb).normalize(), fw=V(u.y,-u.x);
    const onLine=y=>bb.clone().addScaledVector(u,(y-bb.y)/u.y);
    const jY=hT.y-.085, J=onLine(jY), S=onLine(jY-.165), hS=S.y-bb.y, mastTop=onLine(jY+.04);
    const stPts=[bb.clone(), onLine(bb.y+hS*.28).addScaledVector(fw,.011), onLine(bb.y+hS*.58).addScaledVector(fw,.013), onLine(bb.y+hS*.85).addScaledVector(fw,.006), S, J, mastTop];
    const stCv=new THREE.CatmullRomCurve3(stPts,false,'centripetal');
    sweep(stPts, t=>({a:.0165+.006*(1-sm(t,0,.22))+.0055*sm(t,.62,.88), b:.014+.012*(1-sm(t,0,.2)), e:2.3, k:.6}), F, fw, 40);
    const stAt=y=>{ let lo=0,hi=1; for(let i=0;i<30;i++){ const mi=(lo+hi)/2; stCv.getPointAt(mi).y<y? lo=mi : hi=mi; } return lo; };
    const stTan=y=>stCv.getTangentAt(stAt(y));

    /* ---- reggisella aero a D (nero) e testa del morsetto ---- */
    sweep([mastTop.clone().addScaledVector(u,-.03), Ptop], ()=>({a:.02, b:.011, e:2.4, k:.55}), m.dark, fw, 8);
    const hd=blob(Ptop.clone().add(V(.004,.012)), .028, .012, .016, m.dark);
    const cr=new THREE.Mesh(new THREE.BoxGeometry(.06,.01,.034), m.dark); cr.position.set(A.x-.002,A.y-.022,0); g.add(cr);
    [-1,1].forEach(sd=>{ const pl=new THREE.Mesh(new THREE.BoxGeometry(.052,.012,.005), m.dark); pl.position.set(A.x-.002,A.y-.012,sd*.016); g.add(pl); });
    cyl(V(Ptop.x+.004,Ptop.y+.012), .006, .038, m.metal, 10);

    /* ---- cannotto: alto, rastremato (60 mm sotto, 44 mm sopra), muso tondo e coda tronca ---- */
    sweep([onHead(-.004), onHead(.5), hBot], t=>({a:.025+.009*sm(t,.15,1), b:.021+.007*sm(t,.2,1), e:2.2, k:.72}), F, V(1,0,0), 16);
    // copertura piatta del cockpit integrato (sotto il punto attacco)
    sweep([onHead(-.002), hT.clone().addScaledVector(d,-.011)], ()=>({a:.0245, b:.0205, e:2.6, k:.75}), m.dark, V(1,0,0), 3);

    /* ---- orizzontale: schiacciato, in discesa verso il nodo sella, si allarga sul cannotto ---- */
    const Hj=onHead(.1);
    sweep([J, lerp(J,Hj,.6), Hj], t=>({a:.0175+.011*sm(t,.55,1), b:.014+.005*sm(t,.5,1), e:2.6}), F, V(0,1,0), 28);

    /* ---- obliquo: profondo 50 mm, più grande sul cannotto, si allarga in Z sul movimento ---- */
    const Hd=onHead(.78), D0=bb.clone().add(V(.012,.016)), dDT=sub(Hd,D0).normalize(), dtN=V(dDT.y,-dDT.x);
    sweep([Hd, lerp(Hd,D0,.5), D0], t=>({a:.028+.009*(1-sm(t,0,.3)), b:.018+.011*sm(t,.6,1), e:2.3, k:.65}), F, dtN, 32);

    /* ---- raccordi interni ampi ---- */
    fillet(Hj, sub(J,Hj), .028, d, .018, .032, .026);                          // orizzontale / cannotto
    fillet(Hd, sub(D0,Hd), .024, d.clone().negate(), .023, .03, .03);        // obliquo / cannotto
    fillet(J, sub(Hj,J), .0175, stTan(J.y).negate(), .022, .036, .024);        // nodo sella (angolo interno arrotondato)
    // V sopra il movimento: incrocio fra obliquo e piantone
    const st0=stTan(bb.y+.04), dd=dDT, den=dd.x*st0.y-dd.y*st0.x, w0=sub(bb,D0), tI=(w0.x*st0.y-w0.y*st0.x)/den, X=D0.clone().addScaledVector(dd,tI);
    fillet(X, dd, .018, st0, .0225, .036, .03);
    fillet(bb, sub(rear,bb), .017, stTan(bb.y+.05), .014, .03, .04);           // foderi bassi / piantone
    const dSS=sub(rear,S).normalize();
    fillet(S, dSS, .009, stTan(S.y), .011, .026, .022);                          // obliqui posteriori / piantone, sopra
    fillet(S, dSS, .009, stTan(S.y).negate(), .011, .02, .022);                  // e sotto

    /* ---- carro posteriore: obliqui piatti attaccati in basso sul piantone, foderi alti e dritti ---- */
    [-1,1].forEach(sd=>{
      const R=V(rear.x,rear.y,sd*.064);
      sweep([V(S.x-.004,S.y,sd*.011), lerp(V(S.x,S.y,sd*.04),R,.5).add(V(0,0,sd*.012)), V(R.x+.014,R.y+.018,R.z)],
        t=>({a:.0105-.003*t, b:.0068-.0015*t, e:2.6}), F, V(1,1,0), 24, 16);
      const k=sd>0?1.08:1;
      sweep([V(bb.x-.012,bb.y-.004,sd*.024), V(lerp(bb,rear,.4).x,lerp(bb,rear,.4).y-.002,sd*.054), V(R.x+.022,R.y+.002,R.z)],
        t=>({a:(.019-.009*sm(t,0,1))*k, b:.011-.0035*t, e:2.6}), F, V(0,1,0), 24, 16);
      // forcellino: piastra con gancio cambio rivolto in basso sul lato trasmissione
      const sh=new THREE.Shape(), pts=sd>0? [[.03,.016],[.032,-.008],[.01,-.016],[-.002,-.026],[-.004,-.044],[-.016,-.046],[-.016,-.016],[-.014,.006],[-.004,.016]]
                                           : [[.03,.016],[.032,-.008],[.01,-.016],[-.01,-.014],[-.015,.002],[-.004,.016]];
      sh.moveTo(pts[0][0],pts[0][1]); pts.slice(1).forEach(([x,y])=>sh.lineTo(x,y));
      const dg=new THREE.ExtrudeGeometry(sh,{depth:.006, bevelEnabled:true, bevelThickness:.0015, bevelSize:.0015, bevelSegments:2});
      dg.translate(0,0,-.003); const dm=new THREE.Mesh(dg,F); dm.position.copy(R); g.add(dm);
    });
    // perno passante posteriore
    cyl(rear, .007, .15, m.dark, 12); cyl(V(rear.x,rear.y,.078), .011, .008, m.dark, 16);

    /* ---- movimento centrale: scatola tonda in vista e carenatura sotto ---- */
    blob(bb.clone().add(V(.004,.01)), .044, .038, .04, F, .25);
    cyl(bb, .0245, .09, F, 28);
    cyl(bb, .0185, .095, m.dark, 22);

    /* ---- forcella: testa a filo del cannotto, lame larghe e profonde, curva in avanti in basso ---- */
    sweep([onHead(.93), hBot.clone().addScaledVector(d,.035)], t=>({a:.034-.004*t, b:.028+.016*sm(t,.2,1), e:2.5, k:.72}), F, V(1,0,0), 8);
    const axY=(hT.y-front.y)/Math.sin(th), Fa=hT.clone().addScaledVector(d,axY), off=sub(front,Fa);
    const ax=t=>hBot.clone().addScaledVector(d,.025+t*(axY-hLen-.025));
    [-1,1].forEach(sd=>{
      const pz=t=>sd*(.031+.025*sm(t,0,.6));
      const P=[0,.4,.72,1].map((t,i)=>{ const p=ax(t).addScaledVector(off,[0,.05,.4,1][i]); p.z=pz(t); return p; });
      sweep(P, t=>({a:.03-.014*t, b:.012-.003*t, e:2.3, k:.65}), F, V(1,0,0), 28, 18);
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.014,.014,.008,18), F); dp.rotation.x=Math.PI/2; dp.position.set(front.x,front.y,sd*.056); g.add(dp);
    });
    cyl(front, .0065, .124, m.dark, 12); cyl(V(front.x,front.y,.066), .011, .008, m.dark, 16);

    /* ---- guarnitura minima (perno e pedivelle, allineate all'obliquo) per i pedali; niente corone né catena ---- */
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); g.add(cs);
    cs.add(tube(V(0,0,-.085), V(0,0,.085), .012, m.dark));
    const a=Math.atan2(dDT.y,dDT.x);
    [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>{
      const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, sd*.09);
      cs.add(tube(V(0,0,sd*.085), end, .008, m.dark, 1.6));
      attach(cs,'pedal_'+side,end);
    });

    attach(g,'wheel_rear',rear); attach(g,'wheel_front',front);
    attach(g,'saddle',A);
    attach(g,'stem',hT.clone().add(V(0,.03)));
    return g;
  }
};
