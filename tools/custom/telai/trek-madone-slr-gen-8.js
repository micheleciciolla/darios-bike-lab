/* Trek Madone SLR Gen 8: telaio aero in carbonio (solo telaio + forcella, senza trasmissione).
   Tubi a profilo Kammtail, piantone con fessura, seatmast corto, foderi alti attaccati al nodo sella. */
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
    const blob=(p,sx,sy,sz,mat,rz=0)=>{ const b=new THREE.Mesh(new THREE.SphereGeometry(1,24,16),mat); b.scale.set(sx,sy,sz); b.position.copy(p); b.rotation.z=rz; g.add(b); return b; };
    const cylZ=(p,r,h,mat,open)=>{ const c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,24,1,!!open),mat); c.rotation.x=Math.PI/2; c.position.copy(p); g.add(c); return c; };
    const ip=(a,b,t)=>a+(b-a)*t, prof=(d0,d1,w0,w1,k)=>t=>({d:ip(d0,d1,t), w:ip(w0,w1,t), k});

    // assi di riferimento: piantone (dir), avanti perpendicolare al piantone (fw), sterzo verso il basso (ax)
    const L=G.seat.distanceTo(G.bb), dir=new THREE.Vector3().subVectors(G.seat,G.bb).normalize(), fw=V(dir.y,-dir.x);
    const ST=(sv,f)=>G.bb.clone().addScaledVector(dir,sv).addScaledVector(fw,f);
    const ax=new THREE.Vector3().subVectors(G.headB,G.headT).normalize(), HT=t=>G.headT.clone().addScaledVector(ax,t);
    const sJ=.5/dir.y, J=ST(sJ,0);          // nodo piantone / orizzontale / foderi, 0,50 m sopra il movimento
    const top=G.bb.clone().addScaledVector(dir,L+G.post);  // stessa quota sella del telaio generico

    // scatola del movimento centrale vuota: guscio aperto con sede cuscinetti
    const bbm=G.bb;
    cylZ(bbm,.0225,.085,F,true);
    [-1,1].forEach(z=>{ const r=new THREE.Mesh(new THREE.RingGeometry(.0155,.0225,32),F); r.position.set(bbm.x,bbm.y,z*.0425); if(z<0) r.rotation.y=Math.PI; g.add(r); });
    const bore=new THREE.Mesh(new THREE.CylinderGeometry(.0155,.0155,.085,24,1,true), m.rotor); bore.rotation.x=Math.PI/2; bore.position.copy(bbm); g.add(bore);
    blob(bbm.clone().add(V(-.004,.012)),.046,.04,.031,F);

    // sterzo aero rastremato a clessidra, con forcella a filo
    const htLen=G.headT.distanceTo(G.headB)+.03;
    sweep([HT(-.004),HT(htLen*.5),HT(htLen)], t=>({d:.068-.008*Math.sin(Math.PI*t)+.004*t, w:.04-.008*Math.sin(Math.PI*t)+.008*t, k:.8}), F, {lead:V(1,0,0), n:20});
    sweep([HT(-.022),HT(-.002)], ()=>({d:.064,w:.036,k:.8}), m.dark, {lead:V(1,0,0), n:2});
    const crown=HT(htLen+.004);
    const cc=HT(htLen-.02);  // testa forcella larga, a filo dello sterzo
    sweep([cc.clone().add(V(0,0,-.062)), cc.clone(), cc.clone().add(V(0,0,.062))], t=>({d:.07*(1-.3*Math.pow(Math.abs(2*t-1),2)), w:.04*(1-.45*Math.pow(Math.abs(2*t-1),2)), k:.6}), F, {lead:V(1,0,0), bin:V(0,1,0), n:16});

    // orizzontale: scende verso il dietro, leggera curva in su, raccordo profondo sullo sterzo e curva a Y nel seatmast
    const H1=HT(.028).add(V(-.006,0)), ttMid=lerp(H1,J,.5).add(V(0,.012));
    sweep([H1, lerp(H1,ttMid,.5).add(V(0,.004)), ttMid, lerp(ttMid,J,.6).add(V(0,.004)), J.clone().add(V(.035,.004)), J.clone().addScaledVector(dir,.05)],
      t=>({d: t<.12? ip(.068,.038,t/.12) : ip(.038,.03,(t-.12)/.88), w: ip(.03,.024,t), k:.9}), F, {lead:V(0,1,0), n:40});
    // seatmast corto aero con testa piatta
    const mTop=sJ+.12;
    sweep([ST(sJ-.03,-.004), ST(mTop,-.006)], t=>({d:ip(.05,.045,t), w:ip(.024,.02,t), k:.9}), F, {lead:fw, n:8});
    blob(J.clone().addScaledVector(fw,-.008).add(V(0,-.008)),.026,.03,.015,F);
    // cappuccio del seatmast (tecnico) fino al punto sella
    sweep([ST(mTop-.01,-.008), top.clone().add(V(-.006,0))], ()=>({d:.03,w:.016,k:.9}), m.dark, {lead:fw, n:4});
    const head=new THREE.Mesh(new THREE.BoxGeometry(.036,.016,.024), m.dark); head.position.copy(top).add(V(-.004,.01)); g.add(head);

    // obliquo Kammtail, meno grosso, raccordato allo sterzo e alla scatola
    const D1=HT(htLen*.7).add(V(-.008,0));
    sweep([D1, lerp(D1,bbm,.35), lerp(D1,bbm,.7), bbm.clone().add(V(.012,.012))],
      t=>({d: t<.15? ip(.075,.058,t/.15) : t>.85? ip(.058,.066,(t-.85)/.15) : .058, w: t<.15? ip(.04,.035,t/.15) : t>.85? ip(.035,.04,(t-.85)/.15):.035, k:.9}),
      F, {lead:V(1,-1,0), n:40});

    // piantone: parte bassa unica che abbraccia la ruota, poi due elementi paralleli con fessura fino al nodo
    const bow=sv=>.016*Math.sin(Math.PI*Math.min(1,sv/(sJ*.75)))*(sv<sJ*.75?1:0);
    const s0=.13;
    sweep([ST(.0,-.004), ST(.06,bow(.06)-.004), ST(s0+.015,bow(s0)-.008)], t=>({d:ip(.06,.075,t), w:ip(.04,.034,t), k:.7}), F, {lead:fw, n:12});
    const frontPts=[], rearPts=[];
    for(let i=0;i<=6;i++){ const sv=ip(s0,sJ+.01,i/6); frontPts.push(ST(sv,bow(sv)+.013)); rearPts.push(ST(sv, bow(sv)-.034+.016*Math.pow(i/6,3))); }
    sweep(frontPts, t=>({d:ip(.03,.032,t), w:ip(.032,.028,t), k:.8}), F, {lead:fw, n:24});
    sweep(rearPts, t=>({d:ip(.02,.018,t), w:ip(.03,.026,t), k:.6}), F, {lead:fw, n:24});

    [-1,1].forEach(z=>{
      // foderi bassi: alti alla scatola, sottili al forcellino; quello lato trasmissione più basso
      const cs0=bbm.clone().add(V(-.018,-.004,z*.03)), cs1=G.rear.clone().add(V(.02,.003,z*.062));
      const csm=lerp(cs0,cs1,.5).add(V(0,z>0?-.012:-.002,z*.008));
      sweep([cs0,lerp(cs0,csm,.4).add(V(0,z>0?-.004:0)),csm,cs1], t=>({d:ip(.04,.018,Math.pow(t,.8)), w:ip(.024,.015,t), k:.5}), F, {lead:V(0,1,0), n:24});
      // foderi alti: dal nodo sella al forcellino, appena schiacciati
      const ss0=J.clone().addScaledVector(fw,-.024).add(V(0,-.012,z*.014)), ss1=G.rear.clone().add(V(.012,.016,z*.062));
      sweep([ss0, lerp(ss0,ss1,.15).add(V(0,0,z*.012)), lerp(ss0,ss1,.6).add(V(-.003,.003,z*.002)), ss1], t=>({d:ip(.02,.016,t), w:ip(.013,.011,t), k:.4}), F, {lead:V(-1,1,0), n:24});
      // forcellino posteriore piccolo con foro per perno passante 12 mm
      const dp=G.rear.clone().add(V(.004,.004,z*.064));
      cylZ(dp,.015,.008,F); blob(dp.clone().add(V(.014,.008)),.016,.011,.004,F,.6);
      cylZ(V(G.rear.x,G.rear.y,z*.064),.006,.0105,m.dark);
      // forcella: steli aero paralleli (100 mm), leggera curva in avanti vicino al forcellino
      const b0=HT(htLen-.01).add(V(0,0,z*.048)), b1=G.front.clone().add(V(0,0,z*.05));
      const bm=lerp(b0,b1,.62).add(V(-.008,0));
      sweep([b0, lerp(b0,bm,.5).add(V(-.002,0)), bm, lerp(bm,b1,.6).add(V(.002,0)), b1], t=>({d:t<.15? ip(.05,.036,t/.15) : ip(.036,.028,(t-.15)/.85), w:ip(.02,.016,t), k:.8}), F, {lead:V(1,0,0), n:30});
      blob(b1.clone().add(V(0,.004)),.012,.014,.009,F);
      cylZ(V(G.front.x,G.front.y,z*.05),.006,.02,m.dark);
    });
    // forcellino cambio sul lato trasmissione
    const hg=new THREE.Mesh(new THREE.BoxGeometry(.012,.032,.004), m.dark); hg.position.copy(G.rear).add(V(-.008,-.022,.071)); hg.rotation.z=-.25; g.add(hg);
    cylZ(G.rear.clone().add(V(-.012,-.034,.072)),.004,.005,m.metal);
    // attacchi flat mount dei freni a disco (lato sinistro)
    const fm=new THREE.Mesh(new THREE.BoxGeometry(.045,.012,.014),F); fm.position.copy(lerp(G.rear,bbm,.12)).add(V(0,.018,-.06)); fm.rotation.z=Math.atan2(bbm.y-G.rear.y,bbm.x-G.rear.x); g.add(fm);
    const fm2=new THREE.Mesh(new THREE.BoxGeometry(.012,.045,.014),F); fm2.position.copy(G.front).add(V(-.022,.04,-.05)); g.add(fm2);

    // gruppo CRANKSET vuoto (telaio venduto senza guarnitura) con i punti dei pedali
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const a=.5; [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>attach(cs,'pedal_'+side,V(Math.cos(ang)*.17,Math.sin(ang)*.17,sd*.09)));
    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }
};
