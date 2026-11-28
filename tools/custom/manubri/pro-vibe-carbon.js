/* PRO Vibe Carbon: piega nuda in carbonio, top dritti ovalizzati, spalla morbida, drop compatto 128 mm,
   reach 80 mm, drop con leggero flare e code finali che rientrano. Origine = morsetto dell'attacco sul cannotto. */
CUSTOM['manubri/pro-vibe-carbon'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.25, roughness:.42});
    const c = V(.1, -.005);
    const ss = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

    // attacco sottile in un nodo separato: serve solo a collegare la piega al cannotto
    const stem = new THREE.Group(); stem.name = 'ATTACCO';
    stem.add(tube(V(0,-.004), V(c.x-.02, c.y-.002), .0095, m.dark)); g.add(stem);

    /* linea d'asse di metà piega (lato +Z) per punti di controllo. Quote vista dal davanti leggermente dall'alto:
       P(x, v, z) con v = altezza apparente, convertita in y reale. */
    const sE = Math.sin(Math.atan(.35)), cE = Math.cos(Math.atan(.35));
    const P = (x,v,z)=>V(x, (v + x*sE)/cE, z);
    const half = [
      V(0,0,0), V(0,0,.06), V(0,0,.12), V(0,0,.160),
      P(.0015, -.0002, .1790),                            // fine dei top, inizio spalla
      P(.010, -.0045, .1950), P(.018, -.0115, .2022), P(.030, -.021, .2070),
      P(.052, -.037, .2089),                              // curva spalla-drop (raggio esterno ~45 mm vista davanti)
      P(.072, -.052, .2092), P(.080, -.072, .2097),       // flare leggero verso metà drop
      P(.076, -.090, .2085), P(.060, -.108, .2055), P(.040, -.121, .2015),
      V(.015, -.1315, .1975),                              // fondo del drop: inizia a rientrare
      V(-.015, -.1385, .1955), V(-.047, -.1455, .1945), V(-.076, -.152, .194)
    ];
    const full = half.slice(1).reverse().map(p=>V(p.x,p.y,-p.z)).concat(half);
    const spl = new THREE.CatmullRomCurve3(full, false, 'centripetal');
    const NS = 560, RS = 28;
    const pts = spl.getSpacedPoints(NS).map(p=>p.add(c));
    const D=[0]; for(let i=1;i<=NS;i++) D.push(D[i-1]+pts[i].distanceTo(pts[i-1]));
    const Lh = D[NS]/2, mid = NS/2;
    // distanza dal centro dell'inizio spalla
    let iSh = mid; while(pts[iSh].z - c.z < .168) iSh++;
    const dSh = D[iSh] - Lh;

    /* sezione: morsetto 31,8 (appena schiacciato in altezza); top ovali 30,4 (Y) x 24,4 (X); spalla 25,6 tonda; drop rastremato a 23,2 */
    const sec = d=>{
      const toOval = ss(.035,.095,d), toRound = ss(dSh-.01, dSh+.045, d);
      let sy = .0156 + (.0152-.0156)*toOval, sx = .0159 + (.0122-.0159)*toOval;
      sy += (.0128-sy)*toRound; sx += (.0128-sx)*toRound;
      const tap = ss(dSh+.04, Lh-.03, d); sy += (.0116-.0128)*tap; sx += (.0116-.0128)*tap;
      return [sx, sy];
    };
    const SX=[], SY=[];
    for(let i=0;i<=NS;i++){ const [a,b]=sec(Math.abs(D[i]-Lh)); SX.push(a); SY.push(b); }
    // dorso dei top come linea dritta: la sezione cresce o cala solo verso il basso
    for(let i=0;i<=NS;i++){ const d=Math.abs(D[i]-Lh), w=1-ss(dSh, dSh+.05, d); pts[i].y -= w*(SY[i]-.0152); }

    const T=[], N=[], Bn=[];
    for(let i=0;i<=NS;i++){ const p0=pts[Math.max(0,i-1)], p1=pts[Math.min(NS,i+1)]; T.push(p1.clone().sub(p0).normalize()); }
    // trasporto parallelo del riferimento (N avanti, Bn in alto al centro)
    let n0 = V(1,0,0); n0.sub(T[0].clone().multiplyScalar(n0.dot(T[0]))).normalize();
    for(let i=0;i<=NS;i++){
      if(i){ const ax=new THREE.Vector3().crossVectors(T[i-1],T[i]); const sn=ax.length();
        if(sn>1e-9){ ax.divideScalar(sn); n0.applyAxisAngle(ax, Math.atan2(sn, T[i-1].dot(T[i]))); }
        n0.sub(T[i].clone().multiplyScalar(n0.dot(T[i]))).normalize(); }
      N.push(n0.clone()); Bn.push(new THREE.Vector3().crossVectors(T[i],n0).normalize());
    }
    if(Bn[mid].y<0) for(let i=0;i<=NS;i++){ N[i].negate(); Bn[i].negate(); }
    if(N[mid].x<0) for(let i=0;i<=NS;i++) N[i].negate();

    const pos=[], idx=[];
    for(let i=0;i<=NS;i++) for(let j=0;j<RS;j++){ const t=j/RS*Math.PI*2;
      const p=pts[i].clone().addScaledVector(N[i],SX[i]*Math.cos(t)).addScaledVector(Bn[i],SY[i]*Math.sin(t)); pos.push(p.x,p.y,p.z); }
    for(let i=0;i<NS;i++) for(let j=0;j<RS;j++){ const a0=i*RS+j, b0=i*RS+(j+1)%RS, c0=a0+RS, d0=b0+RS; idx.push(a0,c0,b0, b0,c0,d0); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,B));

    // estremità arrotondate: calotta in carbonio con tappo scuro incassato
    [0,NS].forEach(i=>{ const out=T[i].clone().multiplyScalar(i?1:-1), r=SX[i];
      const q=new THREE.Quaternion().setFromUnitVectors(V(0,1,0),out);
      const dome=new THREE.Mesh(new THREE.SphereGeometry(r*.995,24,14), B);
      dome.scale.set(1,.55,1); dome.position.copy(pts[i]); dome.quaternion.copy(q); g.add(dome);
      const plug=new THREE.Mesh(new THREE.SphereGeometry(r*.72,18,10), m.tire);
      plug.scale.set(1,.3,1); plug.position.copy(pts[i]).addScaledVector(out, r*.5); plug.quaternion.copy(q); g.add(plug); });

    // fori ovali d'ingresso cavi sulla faccia anteriore-alta del top, all'inizio della spalla
    [-1,1].forEach(sd=>{ let i=mid; while(sd*(pts[i].z-c.z) < .172) i+=sd;
      const ang=.75;
      const dirN=N[i].clone().multiplyScalar(Math.cos(ang)).addScaledVector(Bn[i],Math.sin(ang)).normalize();
      const rr=Math.hypot(SX[i]*Math.cos(ang), SY[i]*Math.sin(ang));
      const port=new THREE.Mesh(new THREE.SphereGeometry(1,14,10), m.tire); port.scale.set(.0065,.0032,.0016);
      port.position.copy(pts[i]).addScaledVector(dirN, rr*.97);
      port.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(T[i],new THREE.Vector3().crossVectors(dirN,T[i]),dirN)); g.add(port); });
    return g;
  }
};
