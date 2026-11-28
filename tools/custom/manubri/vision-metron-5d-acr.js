/* Vision Metron 5D ACR: piega/attacco integrati in carbonio, tops alari, drop compatto 128 mm, reach 80 mm.
   Origine = centro del morsetto sul cannotto; la piega e' una sola sezione variabile da un drop all'altro. */
(function(){
  const sm=(a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
  const mix=(a,b,t)=>a+(b-a)*t;
  const spow=(v,p)=>Math.sign(v)*Math.pow(Math.abs(v),p);

  // Mesh da anelli di M punti (senso antiorario attorno all'asse), con tappi alle estremita'
  function ringMesh(rings, M, mat){
    const pos=[], idx=[], R=rings.length;
    rings.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,p.z)));
    for(let i=0;i<R-1;i++) for(let j=0;j<M;j++){
      const a=i*M+j, b=i*M+(j+1)%M, c=(i+1)*M+j, d=(i+1)*M+(j+1)%M; idx.push(a,b,c, b,d,c); }
    [[0,true],[R-1,false]].forEach(([i,start])=>{
      const ctr=new THREE.Vector3(); rings[i].forEach(p=>ctr.add(p)); ctr.multiplyScalar(1/M);
      const k=pos.length/3; pos.push(ctr.x,ctr.y,ctr.z);
      for(let j=0;j<M;j++){ const a=i*M+j, b=i*M+(j+1)%M; if(start) idx.push(k,b,a); else idx.push(k,a,b); }
    });
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    return new THREE.Mesh(geo,mat);
  }

  CUSTOM['manubri/vision-metron-5d-acr'] = {
    build(type, s){
      const g=new THREE.Group(), m=mats(), C=colorMat({metalness:.12, roughness:.38});
      const cx=.1, cy=.018, W=(s&&s.w||.21)+.009;          // bar 100 mm avanti, larghezza alle spalle
      const rise=.003, aw=.024, bw=.0105, r0=.012;           // tops: corda 48 x 20 mm al centro, tubo 24 mm

      /* ---- Piega: drop sinistro -> tops -> drop destro ---- */
      const half=[[0,rise,0],[0,.0027,.05],[0,.0017,.10],[.001,.0005,.145],[.008,-.001,.178],[.024,-.003,W-.0155],
        [.046,-.006,W-.0035],[.066,-.013,W],[.081,-.03,W],[.087,-.055,W-.0015],[.085,-.08,W-.0035],
        [.066,-.1,W-.0055],[.04,-.115,W-.0075],[.008,-.12,W-.009],[-.03,-.118,W-.0105]];
      const ctrl=[]; for(let i=half.length-1;i>0;i--){ const h=half[i]; ctrl.push(V(cx+h[0],cy+h[1],-h[2])); }
      half.forEach(h=>ctrl.push(V(cx+h[0],cy+h[1],h[2])));
      const cur=new THREE.CatmullRomCurve3(ctrl,false,'centripetal'), L=cur.getLength(), N=320, M=28;
      // arco dove la piega punta in avanti: li' il riferimento della sezione passa da Y a Z
      let sR=0, best=-1; for(let i=N/2;i<=N;i++){ const T=cur.getTangentAt(i/N); if(T.x>best){ best=T.x; sR=i/N*L-L/2; } }
      const rings=[];
      for(let i=0;i<=N;i++){
        const u=i/N, p=cur.getPointAt(u), T=cur.getTangentAt(u), sa=Math.abs(u*L-L/2);
        const wf=1-sm(.10,.14,sa), k=sm(sR-.02,sR+.02,sa);
        let a=mix(r0, aw-.002*sm(0,.10,sa), wf), b=mix(r0, bw-.0012*sm(0,.10,sa), wf);
        a+=.002*sm(.5,.9,-T.y)*(1-wf);                       // drop leggermente ovale (28 x 24 mm)
        const n=2+.7*wf, tap=.25*wf;
        const ref=V(0,1-k,Math.sign(p.z||1)*k).normalize();
        const e2=ref.clone().addScaledVector(T,-ref.dot(T)).normalize(), e1=new THREE.Vector3().crossVectors(e2,T);
        const ring=[];
        for(let j=0;j<M;j++){ const th=j/M*Math.PI*2, co=Math.cos(th), si=Math.sin(th);
          const x=a*spow(co,2/n), y=b*spow(si,2/n)*(1-tap*Math.pow(Math.max(0,-co),1.5));
          ring.push(p.clone().addScaledVector(e1,x).addScaledVector(e2,y)); }
        rings.push(ring);
      }
      g.add(ringMesh(rings,M,C));
      // tappi dei drop
      [-1,1].forEach(sd=>{ const e=ctrl[sd<0?0:ctrl.length-1], d=ctrl[sd<0?1:ctrl.length-2];
        const dir=new THREE.Vector3().subVectors(e,d).normalize();
        const pl=new THREE.Mesh(new THREE.CylinderGeometry(.0105,.0105,.004,20), m.dark);
        pl.position.copy(e).addScaledVector(dir,.001); pl.quaternion.setFromUnitVectors(V(0,1,0),dir); g.add(pl); });

      /* ---- Attacco integrato: corpo 35 x 30 mm che si allarga a 75 mm con raccordi nei tops ---- */
      const ytT=cy+rise+bw, ybT=cy+rise-bw, M2=40, st=[];
      for(let x=-.021;x<=cx+.0041;x+=.0025){
        // dietro: pianta semicircolare attorno al cannotto (diametro 42 mm)
        const hw=x<0? Math.max(.004,.021*Math.sqrt(1-(x/.021)**2)) : .0175+.0035*(1-sm(0,.035,x));
        const yT=mix(mix(.027,ytT+.005,sm(0,cx-.03,x)), ytT-.001, sm(cx-.026,cx+.004,x));
        const yB=mix(-.0175, ybT+.001, sm(.01,cx,x));
        const yc=(yT+yB)/2, hh=(yT-yB)/2, dx=Math.max(0,(cx-.012)-x), ring=[];
        for(let j=0;j<M2;j++){ const ph=j/M2*Math.PI*2, co=Math.cos(ph), si=Math.sin(ph);
          const y=yc+hh*spow(co,.5), z0=hw*spow(si,.5);
          const dy=Math.max(0,y-ytT,ybT-y), dn=Math.sqrt((dx/.06)**2+(dy/.02)**2);
          const e=dn>=1?0:.022*(1-Math.sqrt(1-(1-dn)**2));
          ring.push(V(x,y,z0*(1+e/hw))); }
        st.push(ring);
      }
      g.add(ringMesh(st,M2,C));
      // tappo superiore del cannotto
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(.013,.0135,.003,32), m.dark); cap.position.y=.0265; g.add(cap);
      return g;
    }
  };
})();
