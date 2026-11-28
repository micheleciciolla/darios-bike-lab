/* Bianchi Specialissima RC: telaio aero in carbonio con tubi a profilo tronco, foderi alti attaccati in cima,
   reggisella aero su piantone a sbalzo, forcella a lame profonde e guarnitura 2x. */
CUSTOM['telai/bianchi-specialissima-rc'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const add=o=>{ g.add(o); return o; };

    // Tubo estruso lungo una curva; prof(t) -> {a: semi-spessore nel piano, b: semi-larghezza in Z, lead, tail, e}
    function sweep(pts, prof, mat, n=36, seg=18){
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), pos=[], idx=[], Z=V(0,0,1), rings=[];
      for(let i=0;i<=n;i++){
        const t=i/n, p=cv.getPointAt(t), T=cv.getTangentAt(t);
        let B=Z.clone().addScaledVector(T,-Z.dot(T)); if(B.length()<1e-3) B=V(0,1,0); B.normalize();
        const N=new THREE.Vector3().crossVectors(B,T).normalize(), P=prof(t), e=P.e||2, ld=P.lead||1, ring=[];
        for(let j=0;j<seg;j++){
          const th=j/seg*Math.PI*2, c=Math.cos(th), sn=Math.sin(th);
          const cu=Math.sign(c)*Math.pow(Math.abs(c),2/e), su=Math.sign(sn)*Math.pow(Math.abs(sn),2/e);
          let v=P.b*su; if(P.tail && cu<0) v*=1-P.tail*Math.abs(cu);
          const q=p.clone().addScaledVector(N,P.a*cu*ld+(P.off||0)).addScaledVector(B,v+(P.dz||0));
          ring.push(q);
        }
        rings.push({p:p.clone().addScaledVector(N,P.off||0).addScaledVector(B,P.dz||0), ring});
      }
      rings.forEach(r=>r.ring.forEach(q=>pos.push(q.x,q.y,q.z)));
      for(let i=0;i<n;i++) for(let j=0;j<seg;j++){ const a=i*seg+j, b=i*seg+(j+1)%seg, c=a+seg, d=b+seg; idx.push(a,c,b, b,c,d); }
      [0,n].forEach((k,ki)=>{ const base=pos.length/3, r=rings[k]; pos.push(r.p.x,r.p.y,r.p.z);
        r.ring.forEach(q=>pos.push(q.x,q.y,q.z));
        for(let j=0;j<seg;j++){ const a=base+1+j, b=base+1+(j+1)%seg; ki? idx.push(base,a,b) : idx.push(base,b,a); } });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      return add(new THREE.Mesh(geo,mat));
    }
    const blob=(p,sx,sy,sz,mat,rz=0)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(1,20,14),mat); o.position.copy(p); o.scale.set(sx,sy,sz); o.rotation.z=rz; return add(o); };
    const sm=(t,a,b)=>{ const x=Math.min(1,Math.max(0,(t-a)/(b-a))); return x*x*(3-2*x); };

    // assi: movimento, reggisella e sellino come geom(); cannotto, forcella e ruote secondo la geometria reale
    // (reach ~0.40, stack ~0.585, sterzo 73°, offset 45 mm, foderi 0.41 m): i punti ATTACH_ seguono
    const bb=G.bb, rear=V(G.rear.x+.015,G.rear.y);
    const HG={corsa:{dx:-.145,dy:-.005,ang:73,ac:.37,off:.045}, gravel:{dx:-.14,dy:0,ang:71.5,ac:.395,off:.05}, citta:{dx:-.14,dy:0,ang:70.5,ac:.39,off:.05}}[type]||{dx:-.145,dy:-.005,ang:73,ac:.37,off:.045};
    const hT=G.headT.clone().add(V(HG.dx,HG.dy)), ha=HG.ang*Math.PI/180, hdir=V(-Math.cos(ha),Math.sin(ha));   // asse sterzo verso l'alto
    const axY=hT.clone().addScaledVector(hdir,-(hT.y-G.front.y)/hdir.y);                // asse sterzo all'altezza del mozzo
    const front=V(axY.x+HG.off/Math.sin(ha),G.front.y);
    const foot=axY.clone().addScaledVector(hdir,-HG.off/Math.tan(ha));                  // piede del mozzo sull'asse
    const hB=foot.addScaledVector(hdir,Math.sqrt(HG.ac*HG.ac-HG.off*HG.off)+.05);       // il cannotto scende 5 cm sotto hB fino alla testa forcella
    const sdir=new THREE.Vector3().subVectors(G.seat,bb).normalize(), sfw=V(sdir.y,-sdir.x);   // avanti, perpendicolare al piantone
    const onSeat=y=>bb.clone().addScaledVector(sdir,(y-bb.y)/sdir.y);
    const onHead=t=>lerp(hB,hT,t);
    const jY=hT.y-.135, J=onSeat(jY);                                // nodo basso: orizzontale inclinata di circa 12°
    const mastTop=onSeat(jY+.055);
    const postTop=G.seat.clone().addScaledVector(sdir,G.post);       // come il generico: il sellino resta allo stesso punto

    // cannotto conico con frontale aero, più largo in basso
    const hLen=hT.distanceTo(hB);
    sweep([hB.clone().addScaledVector(hdir,-.05), hT], t=>({a:.034-.011*t, b:.028-.007*t+.014*(1-sm(t,0,.45)), lead:-1, tail:.35, e:2.2}), F, 16);
    // spessore integrato a filo del cannotto (1 cm)
    sweep([hT.clone().addScaledVector(hdir,-.002), hT.clone().addScaledVector(hdir,.01)], t=>({a:.023-.001*t, b:.021-.001*t, lead:-1, tail:.35, e:2.2}), m.dark, 3);

    // orizzontale: quasi piatta (circa 4°), più alta davanti dove si fonde col cannotto
    const ttF=onHead(Math.min(.88, 1-.022/hLen));
    sweep([J.clone().addScaledVector(sdir,.004), lerp(J,ttF,.5).add(V(0,.004)), ttF], t=>({a:.015+.004*sm(t,.2,.8)+.005*sm(t,.75,1), b:.021+.004*t, lead:1, e:2.8}), F);

    // obliquo: profilo tronco maggiorato, raccordo largo col cannotto, si allarga in Z sul movimento
    const dtT=onHead(.3), dtB=bb.clone().add(V(.03,.02));
    sweep([dtT.clone().addScaledVector(hdir,.02), lerp(dtT,dtB,.5), dtB], t=>({a:.037-.005*t+.026*(1-sm(t,0,.16))+.008*sm(t,.8,1), b:.026+.01*t+.006*sm(t,.75,1), lead:-1, tail:.15, e:3.4}), F);

    // piantone aero curvo, concavo dietro attorno alla ruota, poi piantone a sbalzo sopra il nodo
    const st=[bb.clone(), onSeat(bb.y+.12).addScaledVector(sfw,.014), onSeat(bb.y+.25).addScaledVector(sfw,.022), onSeat(bb.y+.38).addScaledVector(sfw,.01), J, mastTop];
    const tJ=(J.y-bb.y)/(mastTop.y-bb.y);
    sweep(st, t=>({a:.0225+.006*(1-sm(t,0,.2))+.008*Math.exp(-Math.pow((t-tJ+.03)/.05,2)), b:.0125+.012*(1-sm(t,0,.25))+.004*Math.exp(-Math.pow((t-tJ+.04)/.06,2)), lead:1, tail:.4, e:2.2}), F, 48);

    // reggisella aero a profilo tronco (nero), si assottiglia in cima; morsetto tondo nascosto sotto il sellino
    sweep([mastTop.clone().addScaledVector(sdir,-.02), postTop], t=>({a:.018-.003*sm(t,.6,1), b:.0115-.002*sm(t,.6,1), lead:1, tail:.3, e:2.6}), m.dark, 10);
    const clamp=new THREE.Mesh(new THREE.CylinderGeometry(.011,.011,.03,16), m.dark); clamp.rotation.x=Math.PI/2; clamp.position.copy(postTop).add(V(.002,.006)); g.add(clamp);

    // carro posteriore: obliqui a lama dritti attaccati in alto, orizzontali alti e asimmetrici
    const sa=onSeat(jY-.004);
    [-1,1].forEach(sd=>{
      const R=V(rear.x,rear.y,sd*.064);
      sweep([V(sa.x+.004,sa.y+.004,sd*.009), lerp(V(sa.x,sa.y,sd*.04),R,.55).add(V(0,0,sd*.018)), V(R.x+.012,R.y+.018,R.z)],
        t=>({a:.009+.008*(1-sm(t,0,.12))-.0015*t, b:.009+.005*(1-sm(t,0,.12))-.002*t, lead:1, e:2.6}), F, 30, 14);
      const k=sd>0?1.12:1;                                          // lato trasmissione più robusto
      sweep([V(bb.x-.01,bb.y+.002,sd*.032), V(lerp(bb,rear,.35).x,lerp(bb,rear,.35).y-.002,sd*.056), V(R.x+.014,R.y-.004,R.z)],
        t=>({a:(.02-.0095*t+.012*(1-sm(t,0,.22)))*k, b:(.013-.004*t+.004*(1-sm(t,0,.2))), lead:1, e:2.8}), F, 30, 14);
      // forcellino
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.007,18), F); d.rotation.x=Math.PI/2; d.position.copy(R); g.add(d);
    });
    // pinza freno flat mount sul fodero sinistro
    const cal=new THREE.Mesh(new THREE.BoxGeometry(.065,.03,.022), m.dark); cal.position.set(rear.x+.075,rear.y+.012,-.062); cal.rotation.z=-.08; g.add(cal);

    // movimento centrale: scatola larga dove obliquo e foderi si uniscono
    const bbs=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.09,22), F); bbs.rotation.x=Math.PI/2; bbs.position.copy(bb); g.add(bbs);
    blob(bb.clone().add(V(.014,.008)), .062, .048, .05, F, .35);
    blob(bb.clone().add(V(-.03,.004)), .04, .03, .052, F, -.05);   // raccordo largo dei foderi orizzontali

    // forcella: testa che prosegue il profilo del cannotto, lame aero profonde rastremate con rake in basso
    const hBot=hB.clone().addScaledVector(hdir,-.05), crown=hB.clone().addScaledVector(hdir,-.085);
    sweep([hBot.clone().addScaledVector(hdir,.004), crown], t=>({a:.034+.001*t, b:.042+.004*sm(t,0,.6), lead:-1, tail:.35-.1*t, e:2.2+.3*t}), F, 8);
    [-1,1].forEach(sd=>{
      const top=V(crown.x,crown.y+.012,sd*.036), bot=V(front.x,front.y,sd*.055);
      const fw=V(hdir.y,-hdir.x), m1=lerp(top,bot,.5).addScaledVector(fw,-.008).setZ(sd*.047);   // leggera curva, rake in basso
      sweep([top, m1, bot], t=>({a:.0205-.0105*sm(t,0,1), b:.0115-.0035*t, lead:-1, tail:.4, e:2.3}), F, 30, 16);
      const d=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.006,16), F); d.rotation.x=Math.PI/2; d.position.copy(bot); g.add(d);
    });
    const fcal=new THREE.Mesh(new THREE.BoxGeometry(.03,.065,.022), m.dark); fcal.position.copy(lerp(V(crown.x,crown.y,-.06),V(front.x,front.y,-.06),.8)).add(V(-.022,0)); fcal.rotation.z=-.2; g.add(fcal);

    // trasmissione: guarnitura 2x (gruppo CRANKSET), cassetta, cambio e catena dritta
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(bb); g.add(cs);
    const ringM=(ro,ri,z,dep)=>{ const sh=new THREE.Shape(); sh.absarc(0,0,ro,0,Math.PI*2,false); const h=new THREE.Path(); h.absarc(0,0,ri,0,Math.PI*2,true); sh.holes.push(h);
      const geo=new THREE.ExtrudeGeometry(sh,{depth:dep,bevelEnabled:false,curveSegments:56}); geo.translate(0,0,z-dep/2); const o=new THREE.Mesh(geo,m.dark); cs.add(o); return o; };
    ringM(.106,.088,.072,.004); ringM(.074,.06,.064,.004);
    const spider=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,.01,28), m.dark); spider.rotation.x=Math.PI/2; spider.position.z=.07; cs.add(spider);
    for(let k=0;k<4;k++){ const an=k*Math.PI/2+Math.PI/4+.5; cs.add(tube(V(0,0,.07), V(Math.cos(an)*.092,Math.sin(an)*.092,.07), .008, m.dark, 2.2)); }
    const a=.5;
    [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>{
      const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, sd*.09);
      const arm=new THREE.Shape(); arm.moveTo(0,-.021); arm.lineTo(.17,-.011); arm.absarc(.17,0,.011,-Math.PI/2,Math.PI/2,false); arm.lineTo(0,.021); arm.absarc(0,0,.021,Math.PI/2,Math.PI*1.5,false);
      const ag=new THREE.ExtrudeGeometry(arm,{depth:.014,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:2,curveSegments:12}); ag.translate(0,0,-.007);
      const am=new THREE.Mesh(ag,m.dark); am.rotation.z=ang; am.position.z=sd*.084; cs.add(am);
      attach(cs,'pedal_'+side,end);
    });
    const sp=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.18,12), m.metal); sp.rotation.x=Math.PI/2; cs.add(sp);
    // cassetta
    for(let k=0;k<8;k++){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.05-.004*k,.05-.004*k,.0025,28), m.metal); c.rotation.x=Math.PI/2; c.position.set(rear.x,rear.y,.035+.0045*k); g.add(c); }
    // cambio posteriore
    const rdP=V(rear.x+.005,rear.y-.075,.07), rdQ=V(rear.x+.03,rear.y-.135,.07);
    g.add(tube(V(rear.x-.01,rear.y-.01,.07), V(rear.x-.02,rear.y-.05,.072), .012, m.dark, 1.5));
    const cage=new THREE.Mesh(new THREE.BoxGeometry(.03,.09,.008), m.dark); cage.position.copy(lerp(rdP,rdQ,.5)).add(V(0,0,.008)); cage.rotation.z=.4; g.add(cage);
    [rdP,rdQ].forEach(p=>{ const pu=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.006,16), m.metal); pu.rotation.x=Math.PI/2; pu.position.copy(p); g.add(pu); });
    // deragliatore anteriore sul piantone
    const fd=new THREE.Mesh(new THREE.BoxGeometry(.06,.022,.05), m.dark); fd.position.copy(onSeat(bb.y+.135)).add(V(.03,0,.05)); fd.rotation.z=-.15; g.add(fd);
    // catena: tratto superiore dritto dalla corona al pignone, inferiore dalla corona al cambio
    const z=.072, ch=[];
    const seg=(p,q,n)=>{ for(let i=0;i<n;i++) ch.push(lerp(p,q,i/n)); };
    const arc=(c,r,a0,a1,n)=>{ for(let i=0;i<n;i++){ const t=a0+(a1-a0)*i/n; ch.push(V(c.x+Math.cos(t)*r,c.y+Math.sin(t)*r,z)); } };
    const B=V(bb.x,bb.y,z), Rr=V(rear.x,rear.y,z), rc=.04, rr=.106;
    arc(B,rr,-Math.PI*.45,Math.PI*.52,14);
    seg(V(bb.x-.005,bb.y+rr,z), V(rear.x,rear.y+rc,z), 10);
    arc(Rr,rc,Math.PI/2,Math.PI*1.25,5);
    seg(V(rear.x-.028,rear.y-.028,z), V(rdP.x-.016,rdP.y,z), 3);
    arc(V(rdP.x,rdP.y,z),.016,Math.PI,Math.PI*1.5,2);
    seg(V(rdP.x+.01,rdP.y-.02,z), V(rdQ.x-.016,rdQ.y,z), 3);
    arc(V(rdQ.x,rdQ.y,z),.016,Math.PI,Math.PI*1.6,3);
    seg(V(rdQ.x+.01,rdQ.y-.014,z), V(bb.x+Math.cos(-Math.PI*.45)*rr,bb.y+Math.sin(-Math.PI*.45)*rr,z), 10);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ch,true,'catmullrom',.2),160,.0035,6,true), m.dark));

    attach(g,'wheel_rear',rear); attach(g,'wheel_front',front);
    attach(g,'saddle',postTop.clone().add(V(0,.03)));
    attach(g,'stem',hT.clone().add(V(0,.03)));
    return g;
  }
};
