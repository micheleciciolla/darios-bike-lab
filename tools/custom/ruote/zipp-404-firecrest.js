/* Zipp 404 Firecrest Disc (anteriore): cerchio in carbonio hookless 58 mm a sezione toroidale larga (27 mm al tallone,
   ~29 mm a metà altezza, letto raggi arrotondato ~19 mm), 24 raggi in 2a croce, mozzo piccolo con attacco disco a 6 fori. */
CUSTOM['ruote/zipp-404-firecrest'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x2b2b2e, metalness:.15, roughness:.5, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x151517, metalness:.5, roughness:.4, side:THREE.DoubleSide});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x101010, metalness:.6, roughness:.35});
    const alu = new THREE.MeshStandardMaterial({name:'alluminio', color:0x8c8c90, metalness:.85, roughness:.3});
    const R = .318, depth = .058, bed = R - depth, SEG = 120;

    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    const cyl = (r, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };

    // fianco del cerchio: da tallone (27 mm) a pancia (~29 mm) fino al letto raggi arrotondato (spline liscia)
    const flank = new THREE.SplineCurve([
      new THREE.Vector2(R, .0135), new THREE.Vector2(.309, .0141), new THREE.Vector2(.296, .0145),
      new THREE.Vector2(.284, .0142), new THREE.Vector2(.274, .0128), new THREE.Vector2(.2665, .0104),
      new THREE.Vector2(.2622, .0072), new THREE.Vector2(.2605, .0036), new THREE.Vector2(bed, 0)
    ]).getPoints(22).map(p=>[p.x, p.y]);
    // canale hookless: 23 mm interni, 4 mm alla sede del tallone, pozzetto centrale più profondo
    const channel = [[R, .0115], [.3155, .0114], [.3142, .0108], [.3140, .0085], [.3128, .0055],
                     [.3123, .002], [.3123, 0]];
    const half = channel.slice().reverse().concat(flank);               // centro canale, tallone, fianco, letto
    const full = half.concat(half.slice(0, -1).reverse().map(p=>[p[0], -p[1]]));
    g.add(lathe(full, C));

    // valvola in alto, fra due raggi: esce di 12 mm verso il mozzo dal letto raggi
    const vb = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .012, 14), alu);
    vb.position.set(0, bed - .006 + .0005, 0); g.add(vb);
    const vt = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .0016, .006, 10), blk);
    vt.position.set(0, bed - .015, 0); g.add(vt);
    const vn = new THREE.Mesh(new THREE.CylinderGeometry(.0045, .0045, .0025, 6), blk);
    vn.position.set(0, bed - .0015, 0); g.add(vn);

    // mozzo anteriore disco: flange piccole asimmetriche, corpo sottile, attacco disco 6 fori lato -Z, 100 mm
    const FL = -.030, FR = .036, FR_R = .024, rH = .022;
    cyl(.012, FL, FR, blk);
    [FL, FR].forEach(z=>{ cyl(FR_R, z-.0016, z+.0016, blk, 40); });
    cyl(.0155, FR+.0016, FR+.006, blk);                                     // spallamento lato destro
    cyl(.0105, FR+.006, .0465, blk);
    cyl(.0095, .0465, .050, alu);                                           // tappo destro
    // attacco disco 6 fori (diametro 44 mm) senza disco montato
    cyl(.0145, -.036, FL-.0016, blk);
    cyl(.0185, -.0405, -.036, blk, 48);                                     // corpo dell'attacco, a 6 lobi
    for(let k=0;k<6;k++){
      const a = Math.PI/2 + k*Math.PI/3;
      const lug = new THREE.Mesh(new THREE.CylinderGeometry(.0046, .0046, .0046, 16), blk);
      lug.rotation.x = Math.PI/2; lug.position.set(Math.cos(a)*rH, Math.sin(a)*rH, -.0383); g.add(lug);
      const hole = new THREE.Mesh(new THREE.CylinderGeometry(.0026, .0026, .0006, 12), alu);
      hole.rotation.x = Math.PI/2; hole.position.set(Math.cos(a)*rH, Math.sin(a)*rH, -.0409); g.add(hole);
    }
    cyl(.0105, -.0465, -.0405, blk);
    cyl(.0095, -.050, -.0465, alu);                                         // tappo sinistro
    // foro per perno passante da 12 mm
    [-1, 1].forEach(sd=>{ const h = new THREE.Mesh(new THREE.CircleGeometry(.006, 20), m.dark);
      h.position.z = sd*.0502; if(sd<0) h.rotation.y = Math.PI; g.add(h); });

    // 24 raggi a lama in 2a croce (12 per flangia, metà tiranti e metà spinta), nipples sul letto arrotondato
    const N = 24, OFF = 4*Math.PI*2/N, sw = .0023, st = .0009, step = Math.PI*2/N;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + step/2 + i*step, sd = i%2 ? 1 : -1, dirn = (i>>1)%2 ? 1 : -1;
      const ah = a + dirn*OFF, zr = sd*.003, zh = (sd>0? FR : FL) + (dirn>0? .0012 : -.0012);
      const rr = bed + .0006 - .0065;                                       // estremità del raggio dentro il nipple
      const p0 = V(Math.cos(ah)*rH, Math.sin(ah)*rH, zh), p1 = V(Math.cos(a)*rr, Math.sin(a)*rr, zr);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      // lama larga nel piano della ruota, sottile lungo l'asse
      const tg = new THREE.Vector3().crossVectors(dir, V(0, 0, 1)).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa a J nella flangia
      const hd = new THREE.Mesh(new THREE.SphereGeometry(.0019, 8, 6), spk); hd.position.copy(p0); g.add(hd);
      // nipple esterno (diametro 3,9 mm) che sporge 7 mm dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .002, .0075, 10), spk);
      const nd = V(Math.cos(a), Math.sin(a), 0);
      np.position.copy(nd.clone().multiplyScalar(bed + .0006 - .00375)).setZ(zr);
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
