/* 3T Superergo Team: piega in carbonio, 31,8 mm al morsetto, alette ovalizzate, reach 80 mm, drop 125 mm.
   Un unico tubo a sezione variabile (tondo al morsetto, ellisse sulle alette, 23,8 mm su rampe e drop). */
CUSTOM['manubri/3t-superergo-team'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const w = s.w || .21;                 // mezza larghezza ai drop (asse del tubo)
    const c = V(.1, -.0105);              // centro del morsetto: attacco 100 mm, -6 gradi
    const ss = (a, b, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };

    // percorso della metà destra (dx, dy rispetto a c; z), dal centro alla punta del drop
    const P = [[0,0,0],[0,0,.04],[0,0,.08],[0,0,.13],[.012,.0025,.165],[.03,.0065,.19],[.05,.0115,.203],[.064,.0135,.209],
      [.078,.009,.21],[.0855,-.008,.21],[.087,-.03,.21],[.082,-.06,.21],[.07,-.085,.21],[.045,-.112,.21],[.012,-.125,.21],[-.024,-.125,.21],[-.06,-.125,.21]]
      .map(p=>V(c.x+p[0], c.y+p[1], p[2]*w/.21));
    const path = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const N = 180, RS = 28, pts = path.getSpacedPoints(N), L = path.getLength();

    // sezione: semiasse orizzontale (a) e verticale (b) lungo il percorso
    let i13 = pts.findIndex(p=>p.z >= .13*w/.21), iCrown = i13;
    for(let i=i13;i<pts.length;i++) if(pts[i].y > pts[iCrown].y) iCrown = i;
    const sec = pts.map((p,i)=>{
      const z = p.z/w*.21, d = (i-i13)/N*L, dc = (i-iCrown)/N*L;
      const tw = ss(.05, .085, z);                        // dal morsetto 31,8 all'aletta ovale
      let a = .0159 + (.0172-.0159)*tw, b = .0159 + (.011-.0159)*tw;
      if(i > i13){ const tr = ss(0, .075, d); a += (.0119-a)*tr; b += (.0119-b)*tr; }   // aletta -> tondo 23,8
      const bulb = .0012*Math.exp(-(dc*dc)/(2*.018*.018)); // corona della curva un po' piena
      return [a+bulb, b+bulb];
    });

    // trasporto parallelo del riferimento: N parte verticale, Bn orizzontale (avanti-dietro sulle alette)
    const T = pts.map((p,i)=>pts[Math.min(i+1,N)].clone().sub(pts[Math.max(i-1,0)]).normalize());
    const Nn = [V(0,1,0)], Bn = [];
    for(let i=0;i<=N;i++){
      if(i){ const n = Nn[i-1].clone(); n.sub(T[i].clone().multiplyScalar(n.dot(T[i]))).normalize(); Nn.push(n); }
      Bn.push(new THREE.Vector3().crossVectors(T[i], Nn[i]).normalize());
    }
    const half = sd=>{
      const pos = [], idx = [];
      for(let i=0;i<=N;i++){ const [a,b] = sec[i];
        for(let j=0;j<=RS;j++){ const th = j/RS*Math.PI*2;
          const v = pts[i].clone().addScaledVector(Bn[i], Math.cos(th)*a).addScaledVector(Nn[i], Math.sin(th)*b);
          pos.push(v.x, v.y, v.z*sd); } }
      for(let i=0;i<N;i++) for(let j=0;j<RS;j++){ const k = i*(RS+1)+j, k2 = k+RS+1;
        if(sd > 0) idx.push(k, k2, k+1, k+1, k2, k2+1); else idx.push(k, k+1, k2, k+1, k2+1, k2); }
      // tappo piatto alla punta del drop (taglio dritto)
      const e = pts[N], ce = pos.length/3; pos.push(e.x, e.y, e.z*sd);
      const r0 = N*(RS+1);
      for(let j=0;j<RS;j++) sd > 0 ? idx.push(ce, r0+j+1, r0+j) : idx.push(ce, r0+j, r0+j+1);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      return new THREE.Mesh(geo, B);
    };
    g.add(half(1)); g.add(half(-1));

    // attacco basso e sottile (-6 gradi), nero
    g.add(tube(V(0,0), V(c.x-.012, c.y+.00126), .0105, m.dark, 1.15));
    return g;
  }
};
