/* Ritchey WCS VentureMax: piega gravel in alluminio, 31,8 mm al morsetto, reach 73 mm, drop 102 mm, flare 24 gradi.
   Un unico tubo tondo a diametro variabile per lato: alette che curvano dolci nelle rampe, curva compatta, drop svasati. */
CUSTOM['manubri/ritchey-wcs-venturemax'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.3, roughness:.5});
    const w = s.w || .22;                 // mezza larghezza alle leve (asse del tubo)
    const k = w/.22;
    const c = V(.09, -.008);              // centro del morsetto: attacco 90 mm, leggermente in giù
    const ss = (a, b, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };

    // percorso della metà destra (dx, dy rispetto a c; z): alette, rampa, corona, curva, drop svasato
    const P = [[0,0,0],[0,0,.05],[-.002,.002,.10],[.003,.004,.135],[.018,.007,.17],[.038,.010,.195],
      [.056,.0115,.208],[.069,.006,.213],[.0765,-.012,.216],[.078,-.034,.221],[.072,-.058,.231],
      [.055,-.081,.242],[.03,-.097,.253],[0,-.1025,.262],[-.03,-.1035,.27],[-.055,-.1035,.276]]
      .map(p=>V(c.x+p[0], c.y+p[1], p[2]*k));
    const path = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const N = 200, RS = 28, pts = path.getSpacedPoints(N), L = path.getLength();

    // raggio: manicotto 31,8 al centro, alette ~27 mm, poi 23,8 su rampe, curva e drop
    let iRamp = pts.findIndex(p=>p.z >= .13*k);
    const rad = pts.map((p,i)=>{
      const z = p.z/k;
      let r = .0159 + (.0136-.0159)*ss(.06, .09, z);
      if(i > iRamp) r += (.0119-r)*ss(0, .05, (i-iRamp)/N*L);
      return r;
    });

    // trasporto parallelo del riferimento lungo il percorso
    const T = pts.map((p,i)=>pts[Math.min(i+1,N)].clone().sub(pts[Math.max(i-1,0)]).normalize());
    const Nn = [V(0,1,0)], Bn = [];
    for(let i=0;i<=N;i++){
      if(i){ const n = Nn[i-1].clone(); n.sub(T[i].clone().multiplyScalar(n.dot(T[i]))).normalize(); Nn.push(n); }
      Bn.push(new THREE.Vector3().crossVectors(T[i], Nn[i]).normalize());
    }
    const half = sd=>{
      const pos = [], idx = [];
      for(let i=0;i<=N;i++){ const r = rad[i];
        for(let j=0;j<=RS;j++){ const th = j/RS*Math.PI*2;
          const v = pts[i].clone().addScaledVector(Bn[i], Math.cos(th)*r).addScaledVector(Nn[i], Math.sin(th)*r);
          pos.push(v.x, v.y, v.z*sd); } }
      for(let i=0;i<N;i++) for(let j=0;j<RS;j++){ const a = i*(RS+1)+j, b = a+RS+1;
        if(sd > 0) idx.push(a, b, a+1, a+1, b, b+1); else idx.push(a, a+1, b, a+1, b+1, b); }
      const e = pts[N], ce = pos.length/3; pos.push(e.x, e.y, e.z*sd);     // taglio dritto in fondo al drop
      const r0 = N*(RS+1);
      for(let j=0;j<RS;j++) sd > 0 ? idx.push(ce, r0+j+1, r0+j) : idx.push(ce, r0+j, r0+j+1);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, B));
      // tappo dorato a filo del taglio
      const d = T[N], plug = new THREE.Mesh(new THREE.CylinderGeometry(.0105, .0105, .003, 24), m.copper);
      plug.position.set(e.x + d.x*.0012, e.y + d.y*.0012, (e.z + d.z*.0012)*sd);
      plug.quaternion.setFromUnitVectors(V(0,1,0), V(d.x, d.y, d.z*sd).normalize());
      g.add(plug);
    };
    half(1); half(-1);

    // attacco scuro, separato dalla piega: finisce dietro il manicotto
    g.add(tube(V(0,0), V(c.x-.017, c.y), .0135, m.dark));
    return g;
  }
};
