/* Pinarello Dogma F: carbonio aero con tubi Onda curvi, orizzontale inclinato che si apre sul cannotto alto,
   forcella a lame profonde piegate in avanti, piantone che avvolge la ruota, foderi bassi e reggisella aero. */
CUSTOM['telai/pinarello-dogma-f'] = {
  build(type, s){
    const g=new THREE.Group(), m=mats(), F=colorMat({metalness:.1, roughness:.22}), G=geom(type);
    const add=o=>{ g.add(o); return o; }, Z=V(0,0,1);
    const smooth=(a,b,t)=>{ const u=Math.min(1,Math.max(0,(t-a)/(b-a))); return u*u*(3-2*u); };
    const mix=(a,b,u)=>a+(b-a)*u;

    // Tubo estruso lungo una curva; prof(t) -> {d: spessore nel piano, w: larghezza in Z, o: spostamento sulla normale}
    // La normale N punta a sinistra della tangente nel piano XY; nP/nN = esponente della sezione sui due lati di N.
    function sweep(pts, prof, mat, opt={}){
      const n=opt.seg||32, rad=opt.rad||18, nP=opt.nP||2.6, nN=opt.nN||2.6;
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), pos=[], idx=[], ends=[];
      for(let i=0;i<=n;i++){
        const t=i/n, p=cv.getPointAt(t), T=cv.getTangentAt(t);
        const N=new THREE.Vector3().crossVectors(Z,T).normalize(), B=new THREE.Vector3().crossVectors(T,N).normalize(), P=prof(t);
        for(let j=0;j<rad;j++){
          const th=j/rad*Math.PI*2, c=Math.cos(th), sn=Math.sin(th), e=c>=0?nP:nN;
          const cu=Math.sign(c)*Math.pow(Math.abs(c),2/e), su=Math.sign(sn)*Math.pow(Math.abs(sn),2/e);
          const q=p.clone().addScaledVector(N,(P.o||0)+P.d/2*cu).addScaledVector(B,P.w/2*su+(P.z||0));
          pos.push(q.x,q.y,q.z);
        }
        if(i===0||i===n) ends.push(p.clone().addScaledVector(N,P.o||0).addScaledVector(B,P.z||0));
      }
      for(let i=0;i<n;i++) for(let j=0;j<rad;j++){ const a=i*rad+j, b=i*rad+(j+1)%rad, c=a+rad, d=b+rad; idx.push(a,c,b, b,c,d); }
      // tappi alle estremità con vertici propri
      [[0,ends[0],1],[n,ends[1],-1]].forEach(([i,ctr,sg])=>{
        const base=pos.length/3; pos.push(ctr.x,ctr.y,ctr.z);
        for(let j=0;j<rad;j++){ const k=(i*rad+j)*3; pos.push(pos[k],pos[k+1],pos[k+2]); }
        for(let j=0;j<rad;j++){ const a=base+1+j, b=base+1+(j+1)%rad; if(sg>0) idx.push(base,b,a); else idx.push(base,a,b); }
      });
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      return add(new THREE.Mesh(geo, mat));
    }

    // bordo nel piano XY di un tubo creato con sweep (side=+1 lato N, -1 lato opposto)
    function edgeOf(pts, prof, side, n=60){
      const cv=new THREE.CatmullRomCurve3(pts,false,'centripetal'), out=[];
      for(let i=0;i<=n;i++){ const t=i/n, p=cv.getPointAt(t), T=cv.getTangentAt(t), N=V(-T.y,T.x), P=prof(t);
        out.push(V(p.x+N.x*((P.o||0)+side*P.d/2), p.y+N.y*((P.o||0)+side*P.d/2))); }
      return out;
    }

    // assi di riferimento
    const u=new THREE.Vector3().subVectors(G.seat,G.bb).normalize(), L=G.seat.distanceTo(G.bb);
    const sAx=f=>G.bb.clone().addScaledVector(u,L*f);                       // punto sull'asse del piantone
    const h=new THREE.Vector3().subVectors(G.headT,G.headB).normalize(), HL=G.headT.distanceTo(G.headB);
    const hAx=f=>G.headB.clone().addScaledVector(h,HL*f);                    // punto sull'asse sterzo
    const top=G.bb.clone().addScaledVector(u,L+G.post);                     // testa del reggisella (come il generico)

    const fy=y=>(y-G.bb.y)/(G.seat.y-G.bb.y);                              // frazione del piantone a una quota
    const uN=V(-u.y,u.x), hN=V(-h.y,h.x);                                    // normali (indietro) di piantone e sterzo

    /* ---------- cannotto a clessidra, naso sporgente in avanti, testa bassa con spessore scuro ---------- */
    // il cannotto scende fino a diventare la testa larga della forcella, così i due si raccordano senza gradini
    const HT0=-.08, HT1=.8, hf=t=>HT0+t*(HT1-HT0);
    sweep([hAx(HT0), hAx(.2), hAx(.55), hAx(HT1)], t=>{
      const f=hf(t), d=.072-.018*smooth(-.05,.35,f)+.01*smooth(.4,.86,f);
      const nose=.01*Math.sin(Math.PI*Math.min(1,Math.max(0,(f-.28)/.56)));
      const w=.066-.012*smooth(-.05,.3,f)+.006*smooth(.4,.8,f);
      return {d:d+nose, o:-nose/2, w};
    }, F, {seg:28, nP:2.5, nN:2.4});
    // testa forcella larga e squadrata, a filo del cannotto
    sweep([hAx(.04), hAx(-.1), hAx(-.27)], t=>({d:mix(.066,.074,smooth(0,.45,t))-.01*smooth(.6,1,t), w:mix(.058,.1,Math.pow(smooth(.1,1,t),1.4))}), F, {seg:16, nP:3, nN:3});
    const pm=new THREE.MeshStandardMaterial({name:'reggisella', color:0x1e1e1e, metalness:.15, roughness:.35});
    sweep([hAx(HT1-.04), hAx(.95), G.headT.clone().addScaledVector(h,.006)], t=>({d:mix(.05,.044,t), w:mix(.04,.034,t), o:-.002}), pm, {seg:6, nP:2.4, nN:2.4});

    /* ---------- piantone aero profondo, bordo posteriore incavato attorno alla gomma ---------- */
    const TTy=G.step? 0 : G.seat.y-.125, TTf=G.step?.6:fy(TTy), TT0=sAx(TTf);
    const mastF=G.step? TTf+.09/(G.seat.y-G.bb.y) : fy(TTy+.024);
    // distanza lungo la normale dal punto d'asse fino al cerchio gomma+gioco
    const cut=f=>{ const p=sAx(f), dx=p.x-G.rear.x, dy=p.y-G.rear.y, b=dx*uN.x+dy*uN.y, c=dx*dx+dy*dy-.352*.352, D=b*b-c;
      return D<0? 1 : -b-Math.sqrt(D); };
    const Fh=f=>mix(.03,.024,smooth(0,.45,f));
    const Rh=f=>Math.max(.012, Math.min(mix(.034,.05,smooth(0,.12,f))-.026*smooth(.45,.75,f), cut(f)-.0));
    const stPts=[G.bb.clone().add(V(0,-.004))]; [.12,.25,.38,.5,.62,.74].forEach(f=>{ if(f<mastF-.04) stPts.push(sAx(f)); }); stPts.push(sAx(mastF));
    sweep(stPts, t=>{ const f=t*mastF, fh=Fh(f), rh=Rh(f);
      return {d:fh+rh, o:(rh-fh)/2, w:mix(.054,.032,smooth(.02,.3,f))}; }, F, {seg:56, nP:2.1, nN:2.6});

    /* ---------- orizzontale inclinato, si alza a conca nel nodo alto del cannotto ---------- */
    let ttPts=null, ttProf=null;
    if(G.step){
      sweep([sAx(.3), V(.12,.42), V(.35,.6), hAx(.4)], t=>({d:mix(.05,.042,t)+.03*smooth(.75,1,t), w:.042}), F);
    } else {
      const HE=hAx(.7), dv=new THREE.Vector3().subVectors(HE,TT0), len=dv.length(), k=(len-.15)/len;
      const Q=TT0.clone().addScaledVector(dv,k).add(V(0,-.02)), M=lerp(TT0,Q,.5).add(V(0,-.002));
      const Q2=lerp(Q,HE,.55).add(V(0,-.006));
      ttPts=[TT0.clone().add(V(-.012,0)), M, Q, Q2, HE, HE.clone().add(V(.014,.001))];
      ttProf=t=>{
        const fl=smooth(.74,.98,t), up=.002*fl, dn=.15*fl*fl-.06*smooth(.92,1,t);
        return {d:.032+up+dn, o:(up-dn)/2, w:mix(.026,.03,smooth(0,.1,t))+.016*fl-.012*smooth(.93,1,t)};
      };
      sweep(ttPts, ttProf, F, {seg:40});
    }

    /* ---------- obliquo dritto, carenatura profonda in alto raccordata alla forcella ---------- */
    const DT1=hAx(.1).addScaledVector(hN,-.006);
    const dtPts=[G.bb.clone().add(V(.012,.014)), lerp(G.bb,DT1,.35), lerp(G.bb,DT1,.7), DT1], dtProf=t=>{
      const d=mix(.05,.066,smooth(0,.7,t))+.016*smooth(.7,.92,t)-.026*smooth(.93,1,t);
      return {d, w:mix(.058,.042,smooth(0,.25,t))+.008*smooth(.7,.9,t)-.008*smooth(.93,1,t)};
    };
    sweep(dtPts, dtProf, F, {seg:36, nP:2.6, nN:2.6});

    /* ---------- scatola movimento larga e squadrata ---------- */
    sweep([G.bb.clone().add(V(-.034,.004)), G.bb.clone().add(V(0,.006)), G.bb.clone().add(V(.036,.012))], t=>({d:.07, w:.09}), F, {seg:6, nP:4.5, nN:4.5});
    const bbs=new THREE.Mesh(new THREE.CylinderGeometry(.023,.023,.094,24), m.dark); bbs.rotation.x=Math.PI/2; bbs.position.copy(G.bb); add(bbs);

    /* ---------- foderi bassi profondi e asimmetrici, foderi alti bassi e piatti con ponte ad ala ---------- */
    const stF=G.step? .55 : fy(TTy-.15), stayA=sAx(stF).addScaledVector(uN,-.006);
    [-1,1].forEach(sd=>{
      const drive=sd>0, dc=drive?.052:.042;
      sweep([V(G.bb.x+.012,G.bb.y,sd*.03), V(lerp(G.bb,G.rear,.3).x,lerp(G.bb,G.rear,.3).y+.002,sd*.046), V(lerp(G.bb,G.rear,.7).x,lerp(G.bb,G.rear,.7).y+.004,sd*.057), V(G.rear.x+.016,G.rear.y+.002,sd*.062)],
        t=>({d:mix(dc,.021,smooth(0,.9,t)), w:mix(drive?.028:.024,.013,smooth(0,.75,t)), o:.002*(1-t)}), F, {seg:24, rad:16, nP:2.8, nN:2.8});
      const ss0=V(stayA.x,stayA.y,sd*.006), ss1=V(G.rear.x+.012,G.rear.y+.012,sd*.062);
      sweep([ss0, lerp(ss0,ss1,.5).add(V(.003,.007,sd*.004)), ss1], t=>({d:mix(.032,.021,smooth(0,.4,t))-.002*smooth(.8,1,t), w:.012}), F, {seg:24, rad:14, nP:3.4, nN:3.4});
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.008,20), F); dp.rotation.x=Math.PI/2; dp.position.set(G.rear.x+.004,G.rear.y+.004,sd*.064); add(dp);
    });
    const raxle=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.15,12), m.dark); raxle.rotation.x=Math.PI/2; raxle.position.copy(G.rear); add(raxle);

    /* ---------- reggisella aero a D sull'asse del piantone, stessa sezione della testa ---------- */
    sweep([sAx(mastF-.08), sAx(mastF), lerp(sAx(mastF),top,.5), top], t=>({d:mix(.046,.042,t), w:mix(.03,.026,t), o:.002}), pm, {seg:14, nP:5, nN:2.2});
    sweep([top.clone().addScaledVector(u,-.004).add(V(-.014,0)), top.clone().addScaledVector(u,.012), top.clone().addScaledVector(u,.012).add(V(.016,.004))],
      t=>({d:.02, w:.03}), m.dark, {seg:6, nP:3, nN:3});

    /* ---------- forcella Onda: testa larga a filo della carenatura, lame che si piegano avanti e poi indietro ---------- */
    const c0=hAx(-.1), fv=new THREE.Vector3().subVectors(G.front,c0), fwd=V(-fv.y,fv.x).normalize().multiplyScalar(-1);
    if(fwd.x<0) fwd.multiplyScalar(-1);
    [-1,1].forEach(sd=>{
      const fz=t=>sd*mix(.025,.056,smooth(0,.5,t)), bow=t=>.014*Math.sin(Math.PI*Math.pow(t,.9));
      const pts=[0,.2,.42,.62,.8,.93,1].map(t=>lerp(c0,G.front,t).addScaledVector(fwd,bow(t)).add(V(0,0,fz(t))));
      pts[pts.length-1].add(V(.006,-.004));
      sweep(pts, t=>({d:mix(.04,.058,smooth(0,.12,t))-.033*smooth(.12,1,t), w:mix(.012,.02,smooth(0,.12,t))-.007*smooth(.1,.7,t), o:0}), F, {seg:36, rad:16, nP:2.6, nN:2.1});
    });
    const faxle=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.13,12), m.dark); faxle.rotation.x=Math.PI/2; faxle.position.copy(G.front); add(faxle);

    if(G.step){ const fender=(pos,start,len)=>{ const f=new THREE.Mesh(new THREE.TorusGeometry(.365,.012,8,48,len), F); f.position.copy(pos); f.rotation.z=start; f.scale.z=3; add(f); };
      fender(G.rear,Math.PI*.18,Math.PI*.75); fender(G.front,Math.PI*.08,Math.PI*.7); }

    /* ---------- trasmissione ---------- */
    const zF=.056, zR=.034, R1=.104, Rc=.042;
    const cs=new THREE.Group(); cs.name='CRANKSET'; cs.position.copy(G.bb); g.add(cs);
    const darkD=m.dark.clone(); darkD.side=THREE.DoubleSide;
    const big=new THREE.Mesh(new THREE.RingGeometry(.072,R1,56), darkD); big.position.z=zF; cs.add(big);
    const edge=new THREE.Mesh(new THREE.TorusGeometry(R1-.002,.003,6,56), m.dark); edge.position.z=zF; cs.add(edge);
    const small=new THREE.Mesh(new THREE.TorusGeometry(.082,.004,6,48), m.dark); small.position.z=zF-.007; cs.add(small);
    for(let k=0;k<4;k++){ const an=.5+k*Math.PI/2+Math.PI/4; cs.add(tube(V(0,0,zF+.002), V(Math.cos(an)*.078,Math.sin(an)*.078,zF+.002), .007, m.dark, 2)); }
    const spindle=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.17,14), m.dark); spindle.rotation.x=Math.PI/2; cs.add(spindle);
    const a=.5;
    [[1,a,'R'],[-1,a+Math.PI,'L']].forEach(([sd,ang,side])=>{
      const end=V(Math.cos(ang)*.17, Math.sin(ang)*.17, sd*.09);
      cs.add(tube(V(0,0,sd*.075), end, .009, m.dark, 1.7));
      const boss=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.014,14), m.dark); boss.rotation.x=Math.PI/2; boss.position.copy(end); cs.add(boss);
      attach(cs,'pedal_'+side,end);
    });
    // pacco pignoni
    for(let k=0;k<8;k++){ const r=.05-k*.0034, c=new THREE.Mesh(new THREE.CylinderGeometry(r,r,.0025,28), m.metal); c.rotation.x=Math.PI/2; c.position.set(G.rear.x,G.rear.y,.02+k*.0042); add(c); }
    // cambio posteriore con due pulegge
    const rx=G.rear.x, ry=G.rear.y, pU=V(rx-.004,ry-.07), pL=V(rx+.016,ry-.128);
    [pU,pL].forEach(p=>{ const pl=new THREE.Mesh(new THREE.CylinderGeometry(.013,.013,.007,18), m.dark); pl.rotation.x=Math.PI/2; pl.position.set(p.x,p.y,zR); add(pl); });
    add(tube(V(pU.x,pU.y,zR+.008), V(pL.x,pL.y,zR+.008), .009, m.dark, 1.3));
    const body=new THREE.Mesh(new THREE.SphereGeometry(1,16,10), m.dark); body.scale.set(.016,.024,.012); body.position.set(rx-.01,ry-.034,.054); body.rotation.z=.4; add(body);
    add(tube(V(rx+.002,ry-.012,.064), V(rx-.012,ry-.035,.06), .006, m.dark));
    // deragliatore anteriore elettronico, raccordato al piantone
    const fd=sAx(.26), fdb=new THREE.Mesh(new THREE.SphereGeometry(1,18,10), m.dark);
    fdb.scale.set(.026,.013,.024); fdb.position.set(fd.x+.034,fd.y-.004,.036); fdb.rotation.z=-.3; add(fdb);
    // catena: ramo superiore, giro sui pignoni, pulegge del cambio, ramo inferiore
    const cz=x=>mix(zR,zF,smooth(G.rear.x,G.bb.x,x)), bx=G.bb.x, by=G.bb.y;
    const raw=[[bx,by+R1],[mix(bx,rx,.5),mix(by+R1,ry+Rc,.5)],[rx,ry+Rc],[rx-Rc*.75,ry+Rc*.65],[rx-Rc,ry],[rx-Rc*.6,ry-Rc*.8],
      [pU.x+.016,pU.y+.004],[pU.x+.012,pU.y-.014],[pL.x-.016,pL.y+.004],[pL.x-.01,pL.y-.013],[pL.x+.006,pL.y-.017],
      [mix(pL.x,bx,.5),mix(pL.y-.017,by-R1,.5)],[bx,by-R1],[bx+R1*.72,by-R1*.7],[bx+R1,by],[bx+R1*.7,by+R1*.72]];
    const chain=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(raw.map(([x,y])=>V(x,y,cz(x))),true,'centripetal'),180,.0032,5,true), m.dark);
    add(chain);

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }
};
