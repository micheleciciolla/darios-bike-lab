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

    // assi di riferimento
    const u=new THREE.Vector3().subVectors(G.seat,G.bb).normalize(), L=G.seat.distanceTo(G.bb);
    const sAx=f=>G.bb.clone().addScaledVector(u,L*f);                       // punto sull'asse del piantone
    const h=new THREE.Vector3().subVectors(G.headT,G.headB).normalize(), HL=G.headT.distanceTo(G.headB);
    const hAx=f=>G.headB.clone().addScaledVector(h,HL*f);                    // punto sull'asse sterzo
    const top=G.bb.clone().addScaledVector(u,L+G.post);                     // testa del reggisella (come il generico)

    /* ---------- cannotto alto con calotta integrata ---------- */
    sweep([hAx(-.17), hAx(.3), hAx(.7), hAx(.93)], t=>({d:mix(.074,.055,smooth(0,.45,t))+.004*smooth(.7,1,t), w:mix(.056,.046,smooth(0,.5,t))+.002*smooth(.7,1,t)}), F, {seg:16});
    sweep([hAx(.9), hAx(1), hAx(1.075)], t=>({d:mix(.058,.05,t), w:mix(.047,.04,t)}), F, {seg:6});
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(.017,.019,.018,20), m.dark); cap.position.copy(hAx(1.075)).add(V(0,.008)); add(cap);

    /* ---------- orizzontale inclinato che si allarga sul cannotto ---------- */
    const TT0=sAx(.755), TTe=hAx(.7);
    if(G.step){
      sweep([sAx(.3), V(.12,.42), V(.35,.6), hAx(.4)], t=>({d:mix(.05,.042,t)+.03*smooth(.75,1,t), w:.042}), F);
    } else {
      const mid=lerp(TT0,TTe,.55).add(V(0,.006));
      sweep([TT0.clone().add(V(-.012,0)), mid, lerp(TT0,TTe,.85), TTe], t=>{
        const f=smooth(.62,1,t), d=mix(.036,.033,smooth(0,.5,t))+.058*f*f;
        return {d, w:mix(.038,.034,smooth(0,.5,t))+.012*f, o:-(d-.034)/2};   // bordo sopra dritto, sotto scende nel cannotto
      }, F, {seg:36});
    }

    /* ---------- obliquo: più sottile, si alza nella testa forcella, si allarga al movimento ---------- */
    const dn=V(-(G.headB.y-G.bb.y),G.headB.x-G.bb.x).normalize();          // normale verso l'interno del triangolo
    sweep([G.bb.clone().add(V(.0,.018)), lerp(G.bb,G.headB,.45).addScaledVector(dn,-.004), lerp(G.bb,G.headB,.85).addScaledVector(dn,-.014), hAx(.2)], t=>{
      const d=mix(.088,.064,smooth(0,.25,t))+.022*smooth(.78,1,t);
      return {d, w:mix(.058,.05,smooth(0,.3,t))+.006*smooth(.8,1,t), o:-.008*smooth(.75,1,t)};
    }, F, {seg:36});

    /* ---------- piantone aero curvo che segue la ruota ---------- */
    sweep([G.bb.clone().add(V(-.002,-.004)), sAx(.2).add(V(.026,0)), sAx(.45).add(V(.014,0)), sAx(.66).add(V(.002,0)), sAx(.8)], t=>({
      d:mix(.074,.058,smooth(.25,.5,t))-.008*smooth(.92,1,t), w:mix(.052,.04,smooth(0,.4,t))-.008*smooth(.92,1,t)
    }), F, {seg:32, nP:2.2, nN:2.8});

    /* ---------- scatola movimento ---------- */
    const bbs=new THREE.Mesh(new THREE.CylinderGeometry(.03,.03,.09,24), F); bbs.rotation.x=Math.PI/2; bbs.position.copy(G.bb); add(bbs);
    const lump=new THREE.Mesh(new THREE.SphereGeometry(1,20,14), F); lump.scale.set(.058,.048,.046); lump.position.copy(G.bb).add(V(.012,.01)); add(lump);

    /* ---------- foderi bassi asimmetrici e foderi alti ribassati, leggermente arcuati ---------- */
    const stayA=sAx(.545);
    [-1,1].forEach(sd=>{
      const drive=sd>0, dc=drive?.04:.034;
      sweep([V(G.bb.x+.01,G.bb.y-.004,sd*.026), V(lerp(G.bb,G.rear,.25).x,lerp(G.bb,G.rear,.25).y-.002,sd*.044), V(lerp(G.bb,G.rear,.7).x,lerp(G.bb,G.rear,.7).y+.004,sd*.056), V(G.rear.x+.016,G.rear.y,sd*.062)],
        t=>({d:mix(dc,.02,smooth(0,.85,t)), w:mix(.024,.012,smooth(0,.7,t))}), F, {seg:24, rad:14});
      const ss0=V(stayA.x+.014,stayA.y,sd*.014), ss1=V(G.rear.x+.012,G.rear.y+.01,sd*.062);
      sweep([ss0, lerp(ss0,ss1,.5).add(V(.004,.014,sd*.002)), ss1], t=>({d:mix(.03,.02,smooth(0,.25,t))-.003*smooth(.7,1,t), w:mix(.014,.012,t)}), F, {seg:24, rad:14});
      const dp=new THREE.Mesh(new THREE.CylinderGeometry(.019,.019,.008,20), F); dp.rotation.x=Math.PI/2; dp.position.set(G.rear.x+.004,G.rear.y+.004,sd*.064); add(dp);
    });
    const raxle=new THREE.Mesh(new THREE.CylinderGeometry(.007,.007,.15,12), m.dark); raxle.rotation.x=Math.PI/2; raxle.position.copy(G.rear); add(raxle);

    /* ---------- reggisella aero a dorso piatto ---------- */
    sweep([sAx(.72), lerp(sAx(.72),top,.5).add(V(-.003,0)), top], t=>({d:mix(.048,.043,t), w:.028}), F, {seg:12, nP:6, nN:2.2});
    const clamp=new THREE.Mesh(new THREE.BoxGeometry(.045,.018,.03), m.dark); clamp.position.copy(top).add(V(.002,.012)); add(clamp);

    /* ---------- forcella Onda: testa larga, lame profonde che si piegano in avanti ---------- */
    sweep([hAx(.05), hAx(-.1), hAx(-.26)], t=>({d:mix(.074,.064,t), w:mix(.058,.11,smooth(0,.7,t))}), F, {seg:8});
    [-1,1].forEach(sd=>{
      const c0=hAx(-.24), fz=t=>sd*mix(.042,.057,t);
      const c1=hAx(-.08), pts=[V(c1.x,c1.y,fz(0)), V(c0.x,c0.y,fz(.08)), V(mix(c0.x,G.front.x,.2)-.004,mix(c0.y,G.front.y,.3),fz(.3)), V(mix(c0.x,G.front.x,.45)-.006,mix(c0.y,G.front.y,.63),fz(.63)), V(G.front.x-.014,G.front.y+.05,fz(.88)), V(G.front.x+.01,G.front.y-.006,fz(1))];
      sweep(pts, t=>({d:mix(.05,.026,smooth(.05,.9,t)), w:mix(.026,.016,t), o:.004*(1-smooth(0,.6,t))}), F, {seg:32, rad:14, nP:2.2, nN:2.6});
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
    [pU,pL].forEach(p=>{ const pl=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.008,18), m.dark); pl.rotation.x=Math.PI/2; pl.position.set(p.x,p.y,zR); add(pl); });
    add(tube(V(pU.x,pU.y,zR+.008), V(pL.x,pL.y,zR+.008), .012, m.dark, 1.4));
    const body=new THREE.Mesh(new THREE.BoxGeometry(.03,.045,.022), m.dark); body.position.set(rx-.012,ry-.035,.058); body.rotation.z=.4; add(body);
    add(tube(V(rx+.002,ry-.012,.064), V(rx-.012,ry-.035,.06), .006, m.dark));
    // deragliatore anteriore sul piantone
    const fd=sAx(.25); const fdm=new THREE.Mesh(new THREE.BoxGeometry(.05,.022,.014), m.dark); fdm.position.set(fd.x+.04,fd.y+.005,zF+.004); fdm.rotation.z=-.25; add(fdm);
    const fdl=new THREE.Mesh(new THREE.BoxGeometry(.014,.016,.04), m.dark); fdl.position.set(fd.x+.035,fd.y+.012,.038); add(fdl);
    // catena: ramo superiore, giro sui pignoni, pulegge del cambio, ramo inferiore
    const cz=x=>mix(zR,zF,smooth(G.rear.x,G.bb.x,x)), bx=G.bb.x, by=G.bb.y;
    const raw=[[bx,by+R1],[mix(bx,rx,.5),mix(by+R1,ry+Rc,.5)],[rx,ry+Rc],[rx-Rc*.75,ry+Rc*.65],[rx-Rc,ry],[rx-Rc*.6,ry-Rc*.8],
      [pU.x+.016,pU.y+.004],[pU.x+.012,pU.y-.014],[pL.x-.016,pL.y+.004],[pL.x-.01,pL.y-.013],[pL.x+.006,pL.y-.017],
      [mix(pL.x,bx,.5),mix(pL.y-.017,by-R1,.5)],[bx,by-R1],[bx+R1*.72,by-R1*.7],[bx+R1,by],[bx+R1*.7,by+R1*.72]];
    const chain=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(raw.map(([x,y])=>V(x,y,cz(x))),true,'centripetal'),180,.0038,5,true), m.dark);
    add(chain);

    attach(g,'wheel_rear',G.rear); attach(g,'wheel_front',G.front);
    attach(g,'saddle',top.clone().add(V(0,.03)));
    attach(g,'stem',G.headT.clone().add(V(0,.03)));
    return g;
  }
};
