/* Mavic Cosmic SLR 45 Disc (anteriore): cerchio in carbonio 45 mm a U arrotondata (24 mm al tallone, ~28 mm a metà fianco),
   24 raggi dritti a lama in 2a croce tangenziale, mozzo piccolo a flange basse, attacco Center Lock senza disco. */
CUSTOM['ruote/mavic-cosmic-slr-45'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x232325, metalness:.15, roughness:.5, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x161618, metalness:.5, roughness:.4, side:THREE.DoubleSide});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x0f0f10, metalness:.6, roughness:.35});
    const alu = new THREE.MeshStandardMaterial({name:'alluminio', color:0x8c8c90, metalness:.85, roughness:.3});
    const R = .318, depth = .045, bed = R - depth, SEG = 120;

    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    const cyl = (r, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };

    // fianco: tallone 24 mm, pancia 28 mm a metà altezza, letto raggi arrotondato (raggio ~10 mm)
    const flank = new THREE.SplineCurve([
      new THREE.Vector2(R, .012), new THREE.Vector2(.313, .0128), new THREE.Vector2(.304, .0137),
      new THREE.Vector2(.295, .0140), new THREE.Vector2(.287, .0134), new THREE.Vector2(.2815, .0118),
      new THREE.Vector2(.2775, .0092), new THREE.Vector2(.2748, .0060), new THREE.Vector2(.2735, .003),
      new THREE.Vector2(bed, 0)
    ]).getPoints(26).map(p=>[p.x, p.y]);
    // canale interno 21 mm con ganci del tallone e pozzetto centrale
    const channel = [[R, .0105], [.3162, .0105], [.3155, .0093], [.3146, .0093], [.3143, .0075],
                     [.3128, .0045], [.3122, .002], [.3122, 0]];
    const half = channel.slice().reverse().concat(flank);
    const full = half.concat(half.slice(0, -1).reverse().map(p=>[p[0], -p[1]]));
    g.add(lathe(full, C));

    // valvola in alto, fra due raggi
    const vb = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .012, 14), alu);
    vb.position.set(0, bed - .0055, 0); g.add(vb);
    const vt = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .0016, .006, 10), blk);
    vt.position.set(0, bed - .0145, 0); g.add(vt);

    // mozzo: corpo 36 mm, flange basse 52 mm spesse 6 mm, asimmetriche (lato disco più interno), OLD 100 mm
    const FL = -.023, FR = .029, FT = .006, rFl = .021, rH = .025;
    cyl(.018, FL, FR, blk, 40);
    [FL, FR].forEach(z=>cyl(rFl, z-FT/2, z+FT/2, blk, 40));
    // lato destro: spallamento, tappo con foro del perno passante
    cyl(.0145, FR+FT/2, .042, blk);
    cyl(.0125, .042, .0475, alu);
    cyl(.0105, .0475, .050, blk);
    // lato sinistro: collare Center Lock scanalato (diametro 45 mm, 8 mm) senza disco
    cyl(.0145, -.034, FL-FT/2, blk);
    cyl(.0205, -.042, -.034, blk, 48);
    for(let k=0;k<24;k++){ const a = k/24*Math.PI*2;
      const sp = new THREE.Mesh(new THREE.BoxGeometry(.0028, .0028, .008), blk);
      sp.position.set(Math.cos(a)*.0212, Math.sin(a)*.0212, -.038); sp.rotation.z = a; g.add(sp); }
    cyl(.0125, -.0475, -.042, alu);
    cyl(.0105, -.050, -.0475, blk);
    [-1, 1].forEach(sd=>{
      const ring = new THREE.Mesh(new THREE.TorusGeometry(.0085, .0012, 8, 32), alu);
      ring.position.z = sd*.0502; g.add(ring);
      const bore = new THREE.Mesh(new THREE.CircleGeometry(.0068, 24), m.dark);
      bore.position.z = sd*.0504; if(sd<0) bore.rotation.y = Math.PI; g.add(bore);
      for(let k=0;k<6;k++){ const a = Math.PI/6 + k*Math.PI/3;      // piccole viti sulla faccia esterna della flangia
        const b = new THREE.Mesh(new THREE.CylinderGeometry(.0012, .0012, .0012, 8), alu);
        b.rotation.x = Math.PI/2; b.position.set(Math.cos(a)*.0172, Math.sin(a)*.0172, sd>0 ? FR+FT/2+.0005 : FL-FT/2-.0005); g.add(b); }
    });

    // 24 raggi dritti a lama, 12 per flangia, 2a croce tangenziale (testa a 60° dal nipple), tiranti e spinta alternati
    const N = 24, step = Math.PI*2/N, OFF = 4*step, sw = .0022, st = .0009;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + step/2 + i*step, sd = i%2 ? 1 : -1, dirn = (i>>1)%2 ? 1 : -1;
      const ah = a + dirn*OFF, zr = sd*.0025, zh = (sd>0? FR : FL) + (dirn>0? .0013 : -.0013);
      const rr = bed - .0055;                                               // estremità del raggio dentro il nipple
      const p0 = V(Math.cos(ah)*rH, Math.sin(ah)*rH, zh), p1 = V(Math.cos(a)*rr, Math.sin(a)*rr, zr);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = new THREE.Vector3().crossVectors(dir, V(0, 0, 1)).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const basis = new THREE.Matrix4().makeBasis(tg, dir, nz);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(basis);
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // sede della testa dritta: bossolo sulla flangia orientato lungo il raggio
      const bs = new THREE.Mesh(new THREE.BoxGeometry(.0048, .008, .0042), blk);
      bs.quaternion.setFromRotationMatrix(basis);
      bs.position.copy(p0).add(dir.clone().multiplyScalar(-.002)); g.add(bs);
      // nipple (diametro 4 mm, 8 mm) che esce dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0017, .002, .008, 10), spk);
      np.position.set(Math.cos(a)*(bed - .0035), Math.sin(a)*(bed - .0035), zr + (zh-zr)*.004/L);
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
