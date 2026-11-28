/* 3T Superergo Team: carbonio, 31,8 mm al morsetto, alette ovali da 37 mm fino alla spalla obliqua (~30 gradi),
   tratto dritto corto sotto le leve, reach 76 mm, drop 123 mm, drop paralleli da 23,8 mm tagliati piatti. */
CUSTOM['manubri/3t-superergo-team'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const w = s.w || .21;                 // mezza larghezza ai drop (asse del tubo)
    const c = V(.1, -.0105);              // centro del morsetto: attacco 100 mm, -6 gradi
    const ss = (a, b, x)=>{ const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };

    // piega ruotata di 8 gradi nell'attacco: rampe un po' su, punte dei drop verso dietro-basso
    const rot = 8*Math.PI/180, ct = Math.cos(rot), st = Math.sin(rot);
    // metà destra (dx, dy rispetto a c; z): alette dritte fino a z 0,152, spalla obliqua in avanti,
    // tratto dritto a z costante sotto le leve, corona, discesa e drop lungo verso dietro
    const P = [[0,0,0],[0,0,.04],[0,0,.08],[0,.0001,.12],[0,.0003,.148],[.001,.0009,.1555],[.0035,.0025,.163],[.0075,.0048,.1705],
      [.0115,.0075,.1785],[.0157,.011,.186],[.0198,.015,.1935],[.0272,.019,.201],[.0365,.022,.206],[.0445,.0237,.209],
      [.0515,.025,.21],[.058,.026,.21],[.066,.0228,.21],[.0715,.0125,.21],[.0745,-.004,.21],[.0742,-.03,.21],
      [.069,-.058,.21],[.057,-.084,.21],[.038,-.105,.21],[.012,-.117,.21],[-.018,-.118,.21],[-.047,-.118,.21],[-.077,-.118,.21]]
      .map(p=>V(c.x+p[0]*ct-p[1]*st, c.y+p[0]*st+p[1]*ct, p[2]*w/.21));
    const path = new THREE.CatmullRomCurve3(P, false, 'centripetal');
    const N = 220, RS = 28, pts = path.getSpacedPoints(N), L = path.getLength();

    // inizio della spalla (z 0,152) e inizio del tratto dritto (z 0,2095), in lunghezza lungo il percorso
    const iS = pts.findIndex(p=>p.z >= .152*w/.21), iH = pts.findIndex(p=>p.z >= .2095*w/.21);
    const sS = iS/N*L, sH = iH/N*L;

    // sezione: semiasse avanti-dietro (a), verticale (b) e spostamento in avanti del centro (o)
    const sec = pts.map((p,i)=>{
      const z = p.z/w*.21, sA = i/N*L;
      const tc = ss(.035, .07, z);                          // fine del manicotto da 31,8 mm
      let a = .0159 + (.0185-.0159)*tc, b = .0159 + (.0138-.0159)*tc, o = .0026*tc*(1-ss(sS, sH, sA));
      const tr = ss(sH-.022, sH+.006, sA);                   // l'aletta ovale resta larga sulla spalla, poi tondo 23,8 mm
      a += .0014*ss(sS-.005, sS+.025, sA);                 // la spalla si allarga ancora un poco in pianta
      a += (.0119-a)*tr; b += (.0119-b)*tr;
      return [a, b, o];
    });

    // trasporto parallelo del riferimento: N parte verticale, Bn orizzontale (verso dietro sulle alette)
    const T = pts.map((p,i)=>pts[Math.min(i+1,N)].clone().sub(pts[Math.max(i-1,0)]).normalize());
    const Nn = [V(-st,ct,0)], Bn = [];
    for(let i=0;i<=N;i++){
      if(i){ const n = Nn[i-1].clone(); n.sub(T[i].clone().multiplyScalar(n.dot(T[i]))).normalize(); Nn.push(n); }
      Bn.push(new THREE.Vector3().crossVectors(T[i], Nn[i]).normalize());
    }
    const half = sd=>{
      const h = new THREE.Group(), pos = [], idx = [];
      for(let i=0;i<=N;i++){ const [a,b,o] = sec[i];
        for(let j=0;j<=RS;j++){ const th = j/RS*Math.PI*2;
          const v = pts[i].clone().addScaledVector(Bn[i], Math.cos(th)*a-o).addScaledVector(Nn[i], Math.sin(th)*b);
          pos.push(v.x, v.y, v.z*sd); } }
      for(let i=0;i<N;i++) for(let j=0;j<RS;j++){ const k = i*(RS+1)+j, k2 = k+RS+1;
        if(sd > 0) idx.push(k, k2, k+1, k+1, k2, k2+1); else idx.push(k, k+1, k2, k+1, k2+1, k2); }
      // taglio dritto alla punta del drop
      const e = pts[N], ce = pos.length/3; pos.push(e.x, e.y, e.z*sd);
      const r0 = N*(RS+1);
      for(let j=0;j<RS;j++) sd > 0 ? idx.push(ce, r0+j+1, r0+j) : idx.push(ce, r0+j, r0+j+1);
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      h.add(new THREE.Mesh(geo, B));
      // foro del tubo aperto: disco scuro appena dentro il bordo del taglio
      const t = T[N].clone(); t.z *= sd;
      const hole = new THREE.Mesh(new THREE.CircleGeometry(.0098, 24), m.dark);
      hole.quaternion.setFromUnitVectors(V(0,0,1), t);
      hole.position.set(e.x, e.y, e.z*sd).addScaledVector(t, .0003); h.add(hole);
      return h;
    };
    g.add(half(1)); g.add(half(-1));

    // attacco basso e sottile (-6 gradi), nero: tiene la piega sul cannotto nel configuratore
    g.add(tube(V(0,0), V(c.x-.012, c.y+.00126), .0105, m.dark, 1.15));
    return g;
  }
};
