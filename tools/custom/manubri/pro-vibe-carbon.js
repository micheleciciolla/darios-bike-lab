/* PRO Vibe Carbon: piega in carbonio con top ovalizzato, spalle ad ampio raggio, drop compatto 125 mm,
   reach 80 mm, leggero flare in basso e passaggio cavi interno. Origine = morsetto dell'attacco sul cannotto. */
CUSTOM['manubri/pro-vibe-carbon'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.25, roughness:.42});
    const c = V(.1, -.005), w = .2;
    // attacco
    g.add(tube(V(0,0), c, .014, m.dark));

    // linea d'asse di metà piega (lato +Z), relativa al morsetto
    const half = [
      V(0,0,0), V(0,0,.05), V(.002,0,.1), V(.006,0,.135), V(.012,-.001,.16),
      V(.026,-.008,.182), V(.045,-.022,.196), V(.063,-.04,.2015), V(.077,-.062,.203),
      V(.08,-.083,.205), V(.068,-.103,.207), V(.042,-.118,.208), V(.008,-.124,.206),
      V(-.028,-.126,.2), V(-.056,-.129,.189), V(-.076,-.131,.181)
    ];
    const pts = half.slice(1).reverse().map(p=>V(p.x,p.y,-p.z)).concat(half).map(p=>p.add(c));
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const L = cv.getLength(), NS = 420, RS = 28;
    const ss = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
    // sezione in funzione della distanza dal centro: [semiasse avanti, semiasse alto, esponente superellisse]
    const sect = d=>{
      const k1 = ss(.05,.11,d), k2 = ss(.15,.215,d);
      const a = .0159 + (.0198-.0159)*k1, b = .0159 + (.015-.0159)*k1, n = 2 + .5*k1;
      const r = .0119 + .0004*ss(.3,.4,d);
      return [a+(r-a)*k2, b+(r-b)*k2, n+(2-n)*k2];
    };
    // trasporto parallelo del riferimento (N avanti, Bn alto sul top)
    const P=[], T=[], N=[], Bn=[], S=[];
    for(let i=0;i<=NS;i++){ const u=i/NS; P.push(cv.getPointAt(u)); T.push(cv.getTangentAt(u).normalize()); S.push(sect(Math.abs(u-.5)*L)); }
    let n0 = V(1,0,0); n0.sub(T[0].clone().multiplyScalar(n0.dot(T[0]))).normalize();
    for(let i=0;i<=NS;i++){
      if(i){ const ax=new THREE.Vector3().crossVectors(T[i-1],T[i]); const sn=ax.length();
        if(sn>1e-9){ ax.divideScalar(sn); n0.applyAxisAngle(ax, Math.atan2(sn, T[i-1].dot(T[i]))); }
        n0.sub(T[i].clone().multiplyScalar(n0.dot(T[i]))).normalize(); }
      N.push(n0.clone()); Bn.push(new THREE.Vector3().crossVectors(T[i],n0).normalize());
    }
    // a metà piega il riferimento deve avere N in avanti e Bn in alto
    const mid = NS/2; if(Bn[mid].y<0) for(let i=0;i<=NS;i++){ N[i].negate(); Bn[i].negate(); }
    if(N[mid].x<0) for(let i=0;i<=NS;i++) N[i].negate();
    const pos=[], idx=[];
    for(let i=0;i<=NS;i++){ const [a,b,n]=S[i];
      for(let j=0;j<RS;j++){ const t=j/RS*Math.PI*2, ct=Math.cos(t), st=Math.sin(t);
        const x=a*Math.sign(ct)*Math.pow(Math.abs(ct),2/n), y=b*Math.sign(st)*Math.pow(Math.abs(st),2/n);
        const p=P[i].clone().addScaledVector(N[i],x).addScaledVector(Bn[i],y); pos.push(p.x,p.y,p.z); } }
    for(let i=0;i<NS;i++) for(let j=0;j<RS;j++){ const a=i*RS+j, b=i*RS+(j+1)%RS, c2=a+RS, d=b+RS; idx.push(a,c2,b, b,c2,d); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,B));

    // tappi di fine piega
    [0,NS].forEach(i=>{ const out=T[i].clone().multiplyScalar(i?1:-1);
      const cap=new THREE.Mesh(new THREE.CylinderGeometry(S[i][0]*.98,S[i][0]*.98,.006,20), m.dark);
      cap.position.copy(P[i]).addScaledVector(out,.002); cap.quaternion.setFromUnitVectors(V(0,1,0),out); g.add(cap); });

    // fori ovali d'ingresso cavi sul fronte del top, vicino alle spalle
    [-1,1].forEach(sd=>{ const u=.5+sd*.165/L, i=Math.round(u*NS), [a,b]=S[i];
      const dirN=N[i].clone().multiplyScalar(Math.cos(.45)).addScaledVector(Bn[i],Math.sin(.45)).normalize();
      const port=new THREE.Mesh(new THREE.SphereGeometry(1,14,10), m.tire); port.scale.set(.006,.0035,.0016);
      port.position.copy(P[i]).addScaledVector(N[i],a*Math.cos(.45)*.97).addScaledVector(Bn[i],b*Math.sin(.45)*.97);
      port.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T[i],new THREE.Vector3().crossVectors(dirN,T[i]),dirN)); g.add(port); });

    // leve compatte sedute sulla curva anteriore dei drop (corpo, corno, leva sottile)
    [-1,1].forEach(sd=>{ const z=sd*.2025;
      const body=new THREE.Mesh(new THREE.SphereGeometry(1,22,14), m.dark); body.scale.set(.036,.016,.0128);
      body.position.set(c.x+.078,c.y-.034,z); body.rotation.z=-.75; g.add(body);
      const horn=new THREE.Mesh(new THREE.SphereGeometry(1,16,10), m.dark); horn.scale.set(.012,.013,.0115);
      horn.position.set(c.x+.103,c.y-.03,z); g.add(horn);
      const bl=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(c.x+.106,c.y-.04,z),V(c.x+.104,c.y-.066,z),V(c.x+.096,c.y-.09,z),V(c.x+.084,c.y-.108,z)]),24,.0045,8,false), m.dark);
      bl.scale.set(1,1,1); g.add(bl); });
    return g;
  }
};
