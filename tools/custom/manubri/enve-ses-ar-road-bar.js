/* ENVE SES AR Road Bar: 40 cm c-c alle leve, reach 76 mm, drop 127 mm, morsetto tondo 31,8 mm,
   ali aero sulla parte alta che si arrotondano prima della curva, drop svasati in fuori. */
CUSTOM['manubri/enve-ses-ar-road-bar'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.12, roughness:.58});
    const c = V(.09, -.005, 0);                       // centro del morsetto del manubrio
    const Rc = .0159, Rr = .012, wa = .019, wb = .0102; // morsetto, tubo curve, mezza corda/spessore ala
    const sm = t => { t = Math.min(1, Math.max(0, t)); return t*t*(3-2*t); };
    // sezione [semiasse orizzontale, semiasse verticale, esponente] alla distanza d dal centro
    const sec = d => {
      if(d < .052) return [Rc, Rc, 2];
      if(d < .062){ const t = sm((d-.052)/.01); return [Rc+(wa-Rc)*t, Rc+(wb-Rc)*t, 2+.6*t]; }
      if(d < .10) return [wa, wb, 2.6];
      const t = sm((d-.10)/.055); return [wa+(Rr-wa)*t, wb+(Rr-wb)*t, 2.6-.6*t];
    };
    // linea d'asse di mezza piega (lato +Z): parte alta, curva ampia, rampa, testa leva, drop
    const pts = [V(0,0,0), V(0,0,.07), V(0,0,.145)];
    [25,50,70,90].forEach(a => { const f = a*Math.PI/180;
      pts.push(V(.055-.055*Math.cos(f), .0035*a/90, .145+.055*Math.sin(f))); });
    [[.066,.007,.2005],[.073,.005,.201],[.077,-.012,.2015],[.0775,-.035,.202],[.073,-.06,.2035],
     [.062,-.087,.205],[.044,-.110,.2068],[.02,-.1245,.2085],[-.005,-.128,.2105],[-.045,-.129,.2145]]
      .forEach(p => pts.push(V(p[0], p[1], p[2])));
    const sweep = (sd) => {
      const cv = new THREE.CatmullRomCurve3(pts.map(p => V(p.x, p.y, p.z*sd).add(c)), false, 'centripetal');
      const L = cv.getLength(), N = 180, M = 28, pos = [], idx = [];
      let T = V(0,0,sd), Nn = V(0,1,0), end, endT;
      for(let i = 0; i <= N; i++){
        const u = i/N, p = cv.getPointAt(u); T = cv.getTangentAt(u).normalize();
        Nn = Nn.sub(T.clone().multiplyScalar(Nn.dot(T))).normalize();
        const S = new THREE.Vector3().crossVectors(Nn, T).normalize(), [a, b, e] = sec(u*L);
        for(let j = 0; j < M; j++){ const th = j/M*Math.PI*2, co = Math.cos(th), si = Math.sin(th);
          const x = Math.sign(co)*Math.pow(Math.abs(co), 2/e)*a, y = Math.sign(si)*Math.pow(Math.abs(si), 2/e)*b;
          const q = p.clone().addScaledVector(S, x).addScaledVector(Nn, y); pos.push(q.x, q.y, q.z); }
        end = p; endT = T.clone();
      }
      for(let i = 0; i < N; i++) for(let j = 0; j < M; j++){
        const A = i*M+j, Bq = (i+1)*M+j, Cq = (i+1)*M+(j+1)%M, D = i*M+(j+1)%M;
        idx.push(A, D, Bq, D, Cq, Bq); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, B));
      // tappo di fine manubrio
      g.add(tube(end.clone().addScaledVector(endT, -.004), end.clone().addScaledVector(endT, .005), Rr+.0006, m.dark));
    };
    sweep(1); sweep(-1);
    // attacco corto centrato (solo il corpo, nessun morsetto o frontalino in vista)
    g.add(tube(V(0,0,0), V(c.x-Rc+.002, c.y, 0), .014, m.dark));
    return g;
  }
};
