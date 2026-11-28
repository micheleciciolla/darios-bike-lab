/* Race Face Chester: pedale flat in nylon composito, piattaforma 110 x 100 mm concava (17 mm ai bordi, 12,5 al centro),
   due finestre passanti a trapezio, spina centrale rialzata con scanalature sulle rampe, 16 pin per lato e perno 9/16". */
CUSTOM['pedali/race-face-chester'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.7});
    const W = .055, Lz = .050, zc = .0632, bt = .002, hb = .0085, depth = 2*(hb - bt);
    // semispessore della piattaforma: 8,5 mm sui bordi d'attacco e d'uscita, 6,25 mm sopra il perno
    const h = x=>.00625 + .00225*Math.min(1, (x/W)*(x/W));

    // poligono (x, u) con spigoli raccordati (raggio per vertice) e lati densificati per la concavità
    const roundPoly = (p, r, n=6, maxSeg=.004)=>{
      const pts = [];
      for(let i=0;i<p.length;i++){
        const a = p[(i+p.length-1)%p.length], b = p[i], c = p[(i+1)%p.length], rr = Array.isArray(r) ? r[i] : r;
        const l1 = Math.hypot(b[0]-a[0], b[1]-a[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]), d = Math.min(rr, l1*.45, l2*.45);
        const p0 = [b[0]+(a[0]-b[0])*d/l1, b[1]+(a[1]-b[1])*d/l1], p2 = [b[0]+(c[0]-b[0])*d/l2, b[1]+(c[1]-b[1])*d/l2];
        for(let k=0;k<=n;k++){ const t=k/n, q=(1-t)*(1-t), w=2*t*(1-t), e=t*t;
          pts.push([q*p0[0]+w*b[0]+e*p2[0], q*p0[1]+w*b[1]+e*p2[1]]); }
      }
      const out = [];
      for(let i=0;i<pts.length;i++){
        const a = pts[i], b = pts[(i+1)%pts.length], k = Math.max(1, Math.ceil(Math.hypot(b[0]-a[0], b[1]-a[1])/maxSeg));
        for(let j=0;j<k;j++) out.push([a[0]+(b[0]-a[0])*j/k, a[1]+(b[1]-a[1])*j/k]);
      }
      return out;
    };
    const v2 = p=>p.map(([x,u])=>new THREE.Vector2(x,u));

    // sagoma: spigoli esterni r 10 mm, spigoli verso il perno smussati 10 mm a 45°, bordi laterali bombati 1,5 mm
    const c = .013;
    const outline = roundPoly([[W,Lz],[-W,Lz],[-W,-Lz+c],[-W+c,-Lz],[W-c,-Lz],[W,-Lz+c]], [.010,.010,.003,.003,.003,.003], 8)
      .map(([x,u])=>{ const f = Math.min(1, Math.max(0, (Math.abs(x)-(W-.012))/.012)); return [x + Math.sign(x)*.0015*f*Math.max(0, 1-(u/Lz)*(u/Lz)), u]; });
    const shape = new THREE.Shape(v2(outline));
    // finestre a trapezio arrotondato 24,5 x 55 mm, lato esterno più corto
    [-1,1].forEach(sx=>{
      shape.holes.push(new THREE.Path(v2(roundPoly([[sx*.009,.0275],[sx*.0335,.024],[sx*.0335,-.024],[sx*.009,-.0275]], .004, 6))));
    });
    const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:true, bevelThickness:bt, bevelSize:bt, bevelOffset:-bt, bevelSegments:1, curveSegments:4});
    geo.rotateX(Math.PI/2); geo.translate(0, depth/2, zc);
    const pos = geo.attributes.position;
    for(let i=0;i<pos.count;i++) pos.setY(i, pos.getY(i)*h(pos.getX(i))/hb);
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, C));

    // spina rialzata lungo Z: 13 mm al centro, 18 mm alle estremità, sporge oltre i due bordi; l'estremità interna fa da mozzo del perno
    const u0 = -Lz - .004, u1 = Lz + .003, ur = .031, ym = .0082, N = 48;
    const halfW = u=>.0065 + .0025*Math.pow(Math.min(1, Math.abs(u)/Lz), 3);
    const topY = u=>Math.abs(u) < ur ? ym : ym - .002*(Math.abs(u)-ur)/((u>0 ? u1 : -u0)-ur);
    // oltre i bordi della piattaforma la spina si chiude a naso arrotondato
    const nose = u=>{ const e = u>0 ? (u-Lz)/(u1-Lz) : (-Lz-u)/(-Lz-u0); return e>0 ? Math.sqrt(Math.max(0, 1 - .55*e*e)) : 1; };
    const prof = u=>{ const k = nose(u), wt = halfW(u)*(.75+.25*k), wb = wt + .0015*k, yt = topY(u)*(.8+.2*k), yl = yt - .003*k;
      return [[wt,yt],[wb,yl],[wb,-yl],[wt,-yt],[-wt,-yt],[-wb,-yl],[-wb,yl],[-wt,yt]]; };
    const secs = [];
    for(let i=0;i<=N;i++){ const u = u0 + (u1-u0)*i/N; secs.push(prof(u).map(([x,y])=>[x, y, zc+u])); }
    const P = [];
    for(let j=0;j<8;j++){ const j2 = (j+1)%8;
      for(let i=0;i<N;i++){ const a = secs[i][j], b = secs[i][j2], cc = secs[i+1][j2], d = secs[i+1][j];
        P.push(...a, ...cc, ...b, ...a, ...d, ...cc); } }
    [[0,1],[N,-1]].forEach(([i,dir])=>{ const s0 = secs[i];
      for(let j=1;j<7;j++){ const a = s0[0], b = s0[j], cc = s0[j+1]; dir>0 ? P.push(...a, ...b, ...cc) : P.push(...a, ...cc, ...b); } });
    const spGeo = new THREE.BufferGeometry();
    spGeo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    spGeo.computeVertexNormals();
    g.add(new THREE.Mesh(spGeo, C));

    // 5 scanalature a chevron sulle rampe di ciascuna estremità della spina, sopra e sotto
    const ga = .22;
    [-1,1].forEach(sy=>[-1,1].forEach(su=>{
      const uEnd = su>0 ? u1 : -u0, slope = .002/(uEnd-ur);
      for(let k=0;k<5;k++){
        const u = su*(.0345 + k*.0026), wt = halfW(u) - .0009, len = wt/Math.cos(ga);
        [-1,1].forEach(sx=>{
          const gr = new THREE.Mesh(new THREE.BoxGeometry(len, .0005, .0007), m.dark);
          // vertice del chevron sull'asse, rivolto verso l'estremità della spina
          gr.position.set(sx*wt/2, sy*(topY(u)-.00015), zc + u - su*Math.tan(ga)*wt/2);
          gr.rotation.set(sy*su*slope, sx*su*ga, 0);
          g.add(gr);
        });
      }
    }));

    // perno 9/16": guarnizione nera, colletto in acciaio da 19 mm lungo 8 mm, filetto 12 mm verso la pedivella
    const satin = m.metal.clone(); satin.roughness = .45; satin.color.setHex(0xb4b4b4);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.0094,.0094,.0068,32), satin);
    collar.rotation.x = Math.PI/2; collar.position.z = .0046; g.add(collar);
    const cham = new THREE.Mesh(new THREE.CylinderGeometry(.0094,.0082,.0012,32), satin);
    cham.rotation.x = -Math.PI/2; cham.position.z = .0006; g.add(cham);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.0088,.0088,.0014,28), m.dark);
    seal.rotation.x = Math.PI/2; seal.position.z = .0087; g.add(seal);
    const tp = [new THREE.Vector2(0,0), new THREE.Vector2(.0066,0)], pitch = .00127, L = .012;
    for(let y=0; y<L-1e-6; y+=pitch){ tp.push(new THREE.Vector2(.0071, y+pitch*.35), new THREE.Vector2(.0071, y+pitch*.5), new THREE.Vector2(.0064, y+pitch)); }
    tp.push(new THREE.Vector2(.0066, L), new THREE.Vector2(0, L));
    const thread = new THREE.Mesh(new THREE.LatheGeometry(tp, 24), m.metal);
    thread.rotation.x = Math.PI/2; thread.position.z = -L; g.add(thread);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.0008,6), m.dark);
    hex.rotation.x = Math.PI/2; hex.position.z = -L+.0003; g.add(hex);

    // 8 pin esagonali per metà su ogni faccia, alti 4,2 mm
    const pins = [];
    [-1,1].forEach(sx=>[-1,1].forEach(su=>{
      pins.push([sx*.0340, su*.0400], [sx*.0242, su*.0320], [sx*.0495, su*.0200], [sx*.0395, su*.0150]);
    }));
    const ph = .0042, pinG = new THREE.CylinderGeometry(.0028,.0028,ph,6), sockG = new THREE.CylinderGeometry(.0013,.0013,.0004,6);
    pins.forEach(([x,u])=>[-1,1].forEach(sy=>{
      const top = h(x);
      const pin = new THREE.Mesh(pinG, m.dark); pin.position.set(x, sy*(top+ph/2-.0004), zc+u); pin.rotation.y = .3; g.add(pin);
      const sk = new THREE.Mesh(sockG, m.metal); sk.position.set(x, sy*(top+ph-.0003), zc+u); g.add(sk);
    }));

    attach(g,'cleat',V(0,ym,zc));
    return g;
  }
};
