/* ENVE SES AR Road Bar 40 cm: c-c 405 mm alle leve, 420 mm ai drop, reach 76 mm, drop 127 mm.
   Morsetto tondo 31,8 mm (zona ruvida 50 mm + gradini brevi), ali aero che si allargano verso una spalla
   ampia e continua, risvolto a "C" leggermente rientrante, rampa corta per le leve, drop che si assottigliano. */
CUSTOM['manubri/enve-ses-ar-road-bar'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.12, roughness:.58});
    const c = V(.09, -.005, 0);                       // centro del morsetto del manubrio
    const Rc = .0159;                                 // raggio del morsetto 31,8
    const sm = t => { t = Math.min(1, Math.max(0, t)); return t*t*(3-2*t); };
    const mix = (p, q, t) => p.map((v, i) => v + (q[i]-v)*t);
    // sezioni [semiasse lungo S (avanti-dietro in alto), semiasse lungo N, esponente, spostamento lungo S]:
    // l'ala cresce solo verso dietro, il bordo anteriore resta dritto
    const WING0 = [.0185, .0100, 2.6, -.0005], WING1 = [.0240, .0095, 2.6, -.0058];
    const RAMP = [.0136, .0124, 2.1, 0], HOOK = [.0131, .0129, 2, 0], END = [.0117, .0117, 2, 0];
    const secTop = z => {
      if(z < .025) return [Rc, Rc, 2, 0];                                           // zona ruvida del morsetto
      if(z < .027){ const r = Rc - .0008*sm((z-.025)/.002); return [r, r, 2, 0]; } // gradino
      if(z < .040) return [Rc-.0008, Rc-.0008, 2, 0];
      if(z < .052) return mix([Rc-.0008, Rc-.0008, 2, 0], WING0, sm((z-.040)/.012)); // passaggio breve all'ala
      return mix(WING0, WING1, Math.pow(Math.min(1, (z-.052)/.103), 1.6));       // corda che cresce verso la spalla
    };
    // linea d'asse di mezza piega (lato +Z). Spalla: arco R 45 mm da z 155 (vista dall'alto) che si
    // sovrappone alla curva in testa R 35 mm (vista di lato) dopo una rampa di 7°; punta rientrante a C.
    const Zs = .155, Rs = .045, Rh = .035, xh = .0655, yh = -.037;
    const K = [[0, 0, 0], [0, 0, .05], [0, 0, .10], [0, 0, .13], [0, 0, Zs]];   // 0-4 parte alta dritta
    [15, 30, 45, 60, 75].forEach((f, i) => { f *= Math.PI/180;                  // 5-9 spalla
      K.push([Rs - Rs*Math.cos(f), [0, 0, -.0003, -.0008, -.0020][i], Zs + Rs*Math.sin(f)]); });
    [[60, .2015], [40, .2025], [20, .2020], [0, .2005]].forEach(([al, z]) => { al *= Math.PI/180;   // 10-13 curva in testa
      K.push([xh - Rh + Rh*Math.cos(al), yh + Rh*Math.sin(al), z]); });
    K.push([.0655, -.0560, .1985], [.0625, -.0760, .1995],                    // 14-15 fronte, punta rientrante
      [.0505, -.1020, .2035], [.0300, -.1215, .2075], [.0040, -.1285, .2100], // 16-18 curva bassa
      [-.0250, -.1285, .2105], [-.0560, -.1285, .2105]);                      // 19-20 drop dritto all'indietro
    const cr = new THREE.CatmullRomCurve3(K.map(p => V(...p)), false, 'centripetal'), nK = K.length - 1;
    const secAt = (k, p) => {
      if(k <= 4) return secTop(p.z);
      if(k <= 9) return mix(WING1, RAMP, sm((k-4.4)/4.4));                   // ala -> tondo lungo la spalla
      if(k <= 11) return mix(RAMP, HOOK, (k-9)/2);
      return mix(HOOK, END, sm((k-11)/(nK-11)));                              // drop che si assottiglia
    };
    const P = [], S = [];
    const N1 = 80, N2 = 300;
    for(let i = 0; i < N1; i++){ const t = i/N1*4/nK, p = cr.getPoint(t); P.push(p); S.push(secAt(t*nK, p)); }
    for(let i = 0; i <= N2; i++){ const t = (4 + i/N2*(nK-4))/nK, p = cr.getPoint(t); P.push(p); S.push(secAt(t*nK, p)); }

    const sweep = sd => {
      const pts = P.map(p => V(p.x, p.y, p.z*sd).add(c)), n = pts.length, M = 28, pos = [], idx = [];
      let Nn = V(0, 1, 0), T;
      for(let i = 0; i < n; i++){
        T = pts[Math.min(n-1, i+1)].clone().sub(pts[Math.max(0, i-1)]).normalize();
        Nn = Nn.sub(T.clone().multiplyScalar(Nn.dot(T))).normalize();
        const Sv = new THREE.Vector3().crossVectors(Nn, T).normalize(), [a, b, e, o] = S[i];
        for(let j = 0; j < M; j++){ const th = j/M*Math.PI*2, co = Math.cos(th), si = Math.sin(th);
          const x = Math.sign(co)*Math.pow(Math.abs(co), 2/e)*a, y = Math.sign(si)*Math.pow(Math.abs(si), 2/e)*b;
          const q = pts[i].clone().addScaledVector(Sv, x + o*sd).addScaledVector(Nn, y); pos.push(q.x, q.y, q.z); }
      }
      for(let i = 0; i < n-1; i++) for(let j = 0; j < M; j++){
        const A = i*M+j, Bq = (i+1)*M+j, Cq = (i+1)*M+(j+1)%M, D = i*M+(j+1)%M;
        idx.push(A, D, Bq, D, Cq, Bq); }
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx); geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, B));
      // tappo di fine manubrio con bordino
      const end = pts[n-1], et = T.clone();
      g.add(tube(end.clone().addScaledVector(et, -.006), end.clone().addScaledVector(et, .002), END[0]+.0004, m.dark));
      g.add(tube(end.clone().addScaledVector(et, .002), end.clone().addScaledVector(et, .0045), END[0]+.0012, m.dark));
    };
    sweep(1); sweep(-1);
    // attacco: serve perché l'origine è sul cannotto; corpo scuro separato dalla piega
    const st = new THREE.Group(); st.name = 'ATTACCO';
    st.add(tube(V(0, 0, 0), V(c.x - Rc + .002, c.y, 0), .0145, m.dark)); g.add(st);
    return g;
  }
};
