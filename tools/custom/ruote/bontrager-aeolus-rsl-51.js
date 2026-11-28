/* Bontrager Aeolus RSL 51 (anteriore, disco): cerchio in carbonio 51 mm, tubeless senza uncino (canale 23 mm, fianchi
   bombati 29 mm), 24 raggi a lama straight-pull incrociati in seconda, mozzo nero con flange piccole. Centro = mozzo, asse Z. */
CUSTOM['ruote/bontrager-aeolus-rsl-51'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x1b1b1d, metalness:.15, roughness:.42, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x151517, metalness:.55, roughness:.38});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x1e1e20, metalness:.6, roughness:.35});
    const R = .318, depth = .051, inner = R - depth, SEG = 180;

    // profilo (raggio, z) girato attorno all'asse; Lathe gira su Y, poi si porta su Z
    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    // mezza sezione (lato +z) dal letto raggi al canale gomma; l'altro lato è speculare
    const half = [[inner,0],[inner+.0004,.0032],[inner+.0018,.0065],[inner+.0045,.0095],[inner+.009,.0122],
      [inner+.016,.0138],[inner+.025,.0145],[inner+.034,.0143],[R-.009,.0138],[R-.004,.0132],[R-.0012,.0128],
      [R,.0124],[R,.0117],[R-.0015,.0115],[R-.0062,.0115],[R-.0068,.0098],[R-.0074,.006],[R-.0078,0]];
    const prof = half.concat(half.slice(0,-1).reverse().map(p=>[p[0],-p[1]]));
    g.add(lathe(prof, C));

    // mozzo anteriore disco: corpo 30 mm, flange 45 mm (lato disco più interna), tappi a 100 mm, attacco Center Lock
    const cyl = (r, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const FL = -.025, FR = .034, rF = .0225;
    cyl(.015, FL, FR, blk);
    [FL, FR].forEach(z=>{ cyl(rF, z-.003, z+.003, blk, 40); cyl(rF-.004, z-.0045, z+.0045, blk, 40); });
    cyl(.012, FR, .046, blk); cyl(.0105, .046, .05, m.metal, 24);
    cyl(.0175, -.041, FL-.003, blk, 24);                      // spline Center Lock (senza disco montato)
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, t=new THREE.Mesh(new THREE.BoxGeometry(.003,.003,.008), blk);
      t.position.set(Math.cos(a)*.0182, Math.sin(a)*.0182, -.037); t.rotation.z=a; g.add(t); }
    cyl(.012, -.046, -.041, blk); cyl(.0105, -.05, -.046, m.metal, 24);
    cyl(.006, -.0505, .0505, m.dark, 16);                     // foro perno passante 12 mm

    // 24 raggi a lama (2,3 x 0,9 mm) incrociati in seconda: sulla flangia sfasati di 60°, tirati e spinti alternati
    const N = 24, sw = .0023, st = .0009, rN = inner + .0045, X = 2*2*Math.PI/N;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + i/N*Math.PI*2, sd = i%2 ? 1 : -1, dirn = (i>>1)%2 ? 1 : -1;
      const ah = a + dirn*X, zf = sd>0 ? FR : FL;
      const p0 = V(Math.cos(ah)*rF*.93, Math.sin(ah)*rF*.93, zf);
      const p1 = V(Math.cos(a)*rN, Math.sin(a)*rN, sd*.0018);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = new THREE.Vector3().crossVectors(V(0,0,1), dir).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa straight-pull nella flangia
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0021,.005,10), blk);
      hd.position.copy(p0).addScaledVector(dir, .002); hd.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(hd);
      // nipple (4 mm) che sporge dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0017,.009,10), blk);
      np.position.set(Math.cos(a)*(inner-.0005), Math.sin(a)*(inner-.0005), sd*.0018);
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
