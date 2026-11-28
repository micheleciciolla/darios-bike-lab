/* Vision Metron 5D ACR: piega/attacco integrati in carbonio, tops alari piatti, drop compatto, reach 80 mm.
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
      const cx=.1, cy=.006, W=(s&&s.w||.21)+.009;           // bar 100 mm avanti, 438 mm c-c alle leve
      const rise=.002, aw=.024, r0=.012;                     // tops: corda 48 mm, ala 19 mm, tubo 24 mm

      /* ---- Piega: drop sinistro -> tops -> drop destro; spalla stretta, hook a 63 mm dai tops ---- */
      const half=[[0,rise,0],[0,rise,.05],[0,.0018,.10],[.001,.0014,.145],[.004,.001,.172],
        [.008,0,W-.012],[.016,-.001,W-.003],[.028,-.003,W+.001],[.041,-.009,W+.0016],[.053,-.022,W+.0012],
        [.060,-.040,W+.0002],[.063,-.06,W+.002],[.059,-.079,W+.0065],[.047,-.096,W+.0062],[.027,-.109,W+.002],
        [.0,-.115,W-.002],[-.03,-.119,W-.0045]];
      const ctrl=[]; for(let i=half.length-1;i>0;i--){ const h=half[i]; ctrl.push(V(cx+h[0],cy+h[1],-h[2])); }
      half.forEach(h=>ctrl.push(V(cx+h[0],cy+h[1],h[2])));
      const cur=new THREE.CatmullRomCurve3(ctrl,false,'centripetal'), L=cur.getLength(), N=380, M=32;
      // arco dove la piega punta in avanti: li' il riferimento della sezione passa da Y a Z
      let sR=0, best=-1; for(let i=N/2;i<=N;i++){ const T=cur.getTangentAt(i/N); if(T.x>best){ best=T.x; sR=i/N*L-L/2; } }
      const rings=[];
      for(let i=0;i<=N;i++){
        const u=i/N, p=cur.getPointAt(u), T=cur.getTangentAt(u), sa=Math.abs(u*L-L/2);
        const wf=1-sm(.165,.228,sa), k=sm(sR-.02,sR+.02,sa);
        const bw=mix(.0108,.0095,sm(.01,.04,sa));              // ala 19 mm, appena piu' spessa sotto l'attacco
        let a=mix(r0, aw, wf), b=mix(r0, bw, wf);
        a+=.002*sm(.5,.9,-T.y)*(1-wf);                         // drop leggermente ovale (28 x 24 mm)
        const sw=.001*sm(L/2-.09,L/2-.035,sa); a+=sw; b+=sw;   // estremita' dei drop leggermente piu' grosse
        const n=2+1.8*wf, tap=.22*wf, lift=(r0-b)*wf;          // dorso piatto, a filo del tubo tondo
        const ref=V(0,1-k,Math.sign(p.z||1)*k).normalize();
        const e2=ref.clone().addScaledVector(T,-ref.dot(T)).normalize(), e1=new THREE.Vector3().crossVectors(e2,T);
        const ring=[];
        for(let j=0;j<M;j++){ const th=j/M*Math.PI*2, co=Math.cos(th), si=Math.sin(th);
          const x=a*spow(co,2/n), y=lift+b*spow(si,2/n)*(1-tap*Math.pow(Math.max(0,-co),1.5));
          ring.push(p.clone().addScaledVector(e1,x).addScaledVector(e2,y)); }
        rings.push(ring);
      }
      g.add(ringMesh(rings,M,C));
      // tappi dei drop
      [-1,1].forEach(sd=>{ const e=ctrl[sd<0?0:ctrl.length-1], d=ctrl[sd<0?1:ctrl.length-2];
        const dir=new THREE.Vector3().subVectors(e,d).normalize();
        const pl=new THREE.Mesh(new THREE.CylinderGeometry(.0115,.0115,.004,20), m.dark);
        pl.position.copy(e).addScaledVector(dir,.001); pl.quaternion.setFromUnitVectors(V(0,1,0),dir); g.add(pl); });

      /* ---- Attacco integrato: corpo 36 mm a spigoli vivi, dorso piatto a filo dei tops, svaso concavo fino a 60 mm ---- */
      const ytT=cy+rise+r0, yCap=ytT+.0012, hwB=.018, xr=-.023, xq=-.005, xw=cx-.024, M2=48, st=[];
      for(let x=xr; x<=cx+.0061; x+=.0015){
        const t=Math.max(0,(xq-x)/(xq-xr));                   // pianta posteriore quasi quadrata
        const hw0=Math.max(.003, hwB*Math.pow(Math.max(0,1-Math.pow(t,4)),.25));
        const fl=Math.pow(Math.min(1,Math.max(0,(x-xq)/(xw-xq))),2.2);   // fianchi concavi: 36 -> 60 mm sull'ala
        const yT=mix(yCap, ytT-.0008, sm(.02,xw,x));
        const yB=mix(-.018, ytT-.017, sm(.012,cx-.012,x));
        const yc=(yT+yB)/2, hh=(yT-yB)/2, ring=[];
        for(let j=0;j<M2;j++){ const ph=j/M2*Math.PI*2, co=Math.cos(ph), si=Math.sin(ph);
          const y=yc+hh*spow(co,.35);
          const su=Math.min(1,Math.max(0,(y-ytT)/Math.max(.003,yT-ytT)));
          const hw=hw0+(.030-hwB)*fl*Math.pow(1-su,1.5);        // raccordo concavo sul dorso dell'ala
          ring.push(V(x,y,hw*spow(si,.35))); }
        st.push(ring);
      }
      g.add(ringMesh(st,M2,C));
      // tappo di serraggio della serie sterzo, piatto sul dorso dell'attacco
      const tc=new THREE.Mesh(new THREE.CylinderGeometry(.0155,.0155,.0026,32), m.dark);
      tc.position.set(0,yCap+.0011,0); g.add(tc);
      return g;
    }
  };
})();
