/* Ritchey WCS VentureMax: piega gravel in alluminio, 31,8 mm al morsetto, reach 73 mm, drop 102 mm, flare 24 gradi.
   Alette ergonomiche ovali e schiacciate che si stringono nel tondo 23,8 mm sulle spalle, curva ampia, drop svasati. */
CUSTOM['manubri/ritchey-wcs-venturemax'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.3, roughness:.5});
    const w = s.w || .22;                 // mezza larghezza alle leve (asse del tubo)
    const k = w/.22;
    const c = V(.09, -.006);              // centro del morsetto: attacco 90 mm, leggermente in giù
    const ss = (a, b, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };

    // percorso della metà destra (dx, dy rispetto a c; z): centro dritto fino a 9 cm, arco in avanti continuo,
    // corona, discesa svasata (flare dalla discesa), drop dritto verso dietro quasi parallelo all'asse bici
    const P = [[0,0,0],[0,0,.045],[0,0,.075],[.0008,.0001,.095],[.003,.0004,.11],[.009,.001,.13],[.019,.002,.15],
      [.033,.0033,.17],[.051,.0042,.19],[.0645,.0022,.205],[.0715,-.0045,.2155],[.0752,-.019,.2245],[.075,-.039,.234],
      [.0695,-.059,.2432],[.057,-.078,.2522],[.037,-.0935,.2598],[.012,-.1012,.2643],[-.018,-.102,.268],[-.05,-.102,.2715]]
      .map(p=>V(c.x+p[0], c.y+p[1], p[2]*k));
    const path = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const N = 240, RS = 36, pts = path.getSpacedPoints(N), L = path.getLength();

    // sezione: semiasse orizzontale (a) e verticale (b), esponente della superellisse (e)
    const iFlat = pts.findIndex(p=>p.z >= .135*k), sFlat = iFlat/N*L;
    const sec = pts.map((p,i)=>{
      const z = p.z/k, sA = i/N*L;
      const t1 = ss(.035, .10, z);                         // manicotto 31,8 -> aletta ovale schiacciata
      let a = .0159 + (.0175-.0159)*t1, b = .0159 + (.0105-.0159)*t1, e = 2 + .6*t1;
      const t2 = ss(sFlat, sFlat+.08, sA);                // aletta -> tondo 23,8 sulle spalle
      a += (.01185-a)*t2; b += (.01185-b)*t2; e += (2-e)*t2;
      const t3 = ss(L-.075, L, sA);                        // leggera rastremazione verso il tappo
      a -= .0006*t3; b -= .0006*t3;
      return [a, b, e];
    });

    // trasporto parallelo del riferimento lungo il percorso (N parte verticale, B orizzontale)
    const T = pts.map((p,i)=>pts[Math.min(i+1,N)].clone().sub(pts[Math.max(i-1,0)]).normalize());
    const Nn = [V(0,1,0)], Bn = [];
    for(let i=0;i<=N;i++){
      if(i){ const n = Nn[i-1].clone(); n.sub(T[i].clone().multiplyScalar(n.dot(T[i]))).normalize(); Nn.push(n); }
      Bn.push(new THREE.Vector3().crossVectors(T[i], Nn[i]).normalize());
    }
    const pw = (x, e)=>Math.sign(x)*Math.pow(Math.abs(x), 2/e);
    const half = sd=>{
      const pos = [], idx = [];
      for(let i=0;i<=N;i++){ const [a, b, e] = sec[i];
        for(let j=0;j<=RS;j++){ const th = j/RS*Math.PI*2;
          const v = pts[i].clone().addScaledVector(Bn[i], pw(Math.cos(th), e)*a).addScaledVector(Nn[i], pw(Math.sin(th), e)*b);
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
      const d = T[N], plug = new THREE.Mesh(new THREE.CylinderGeometry(.0102, .0102, .003, 24), m.copper);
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
