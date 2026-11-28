/* Bontrager Aeolus RSL 51 (anteriore, disco): cerchio in carbonio 51 mm, tubeless senza uncino (canale 23 mm, fianchi
   quasi paralleli 29 mm), letto raggi a U arrotondato, 24 raggi a lama straight-pull in seconda, mozzo nero sottile
   con flange basse e attacco Center Lock. Centro = mozzo, asse Z. */
CUSTOM['ruote/bontrager-aeolus-rsl-51'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x1b1b1d, metalness:.15, roughness:.42, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x151517, metalness:.55, roughness:.38});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x1e1e20, metalness:.6, roughness:.35});
    const R = .318, depth = .0495, inner = R - depth, SEG = 180;

    // profilo (raggio, z) girato attorno all'asse; Lathe gira su Y, poi si porta su Z
    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    // mezza sezione (lato +z): letto raggi a U (raggio 9 mm), fianchi quasi paralleli più larghi verso il tallone
    const rb = .009, zb = .0055, half = [[inner,0],[inner,.003]];
    for(let k=1;k<=8;k++){ const t = k/8*Math.PI/2; half.push([inner+rb-Math.cos(t)*rb, zb+Math.sin(t)*rb*.98]); }
    half.push([inner+.02,.0141],[inner+.032,.0144],[R-.008,.0146],[R-.004,.0145],[R-.0018,.0141],[R-.0006,.0135],
      [R,.0127],[R,.0119],[R-.0012,.0116],[R-.0062,.0116],[R-.0068,.0100],[R-.0073,.0060],[R-.0076,0]);
    const prof = half.concat(half.slice(0,-1).reverse().map(p=>[p[0],-p[1]]));
    g.add(lathe(prof, C));

    // mozzo: guscio liscio e sottile con flange basse (Ø 45 mm), tappi stretti che sporgono 5 mm
    const cyl = (r, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const FL = -.027, FR = .033, rF = .0225, EC = .050;
    const shell = [[.0001,FL-.006],[.0125,FL-.006],[.0135,FL-.004],[rF-.002,FL-.0035],[rF,FL-.0025],[rF,FL+.0025],
      [rF-.003,FL+.0035],[.0155,FL+.007],[.0135,FL+.014],[.0128,(FL+FR)/2],[.0135,FR-.014],[.0155,FR-.007],
      [rF-.003,FR-.0035],[rF,FR-.0025],[rF,FR+.0025],[rF-.002,FR+.0035],[.0135,FR+.004],[.0125,FR+.006],[.0001,FR+.006]];
    g.add(lathe(shell, blk, 48));
    cyl(.0115, FR+.006, EC-.005, blk, 32);                 // collo lato destro fino al tappo
    cyl(.0095, EC-.005, EC, m.metal, 24);                  // tappo destro
    // attacco Center Lock (Ø 40 mm) lato sinistro, senza disco montato
    const zs0 = -.045, zs1 = FL-.006;
    cyl(.0175, zs0, zs1, blk, 36);
    for(let i=0;i<18;i++){ const a=i/18*Math.PI*2, t=new THREE.Mesh(new THREE.BoxGeometry(.0028,.0026,zs1-zs0-.001), blk);
      t.position.set(Math.cos(a)*.0187, Math.sin(a)*.0187, (zs0+zs1)/2+.0005); t.rotation.z=a; g.add(t); }
    cyl(.0115, zs0-.0005, zs0+.0015, blk, 32);
    cyl(.0095, -EC, zs0-.0005, m.metal, 24);               // tappo sinistro
    cyl(.006, -EC-.0003, EC+.0003, m.dark, 16);            // foro perno passante 12 mm

    // 24 raggi a lama (2,0 x 1,0 mm) in seconda: 60° fra foro mozzo e foro cerchio, tirati e spinti alternati
    const N = 24, sw = .002, st = .001, rN = inner + .003, X = 2*4*Math.PI/N;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + i/N*Math.PI*2, sd = i%2 ? 1 : -1, dirn = (i>>1)%2 ? 1 : -1;
      const ah = a + dirn*X, zf = sd>0 ? FR : FL;
      const p0 = V(Math.cos(ah)*rF*.9, Math.sin(ah)*rF*.9, zf);
      const p1 = V(Math.cos(a)*rN, Math.sin(a)*rN, sd*.0015);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = new THREE.Vector3().crossVectors(V(0,0,1), dir).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa straight-pull nella flangia
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0019,.0019,.004,10), blk);
      hd.position.copy(p0).addScaledVector(dir, .0015); hd.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(hd);
      // nipple piccolo che sporge appena dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0019,.0016,.006,10), blk);
      np.position.set(Math.cos(a)*(inner+.0005), Math.sin(a)*(inner+.0005), sd*.0015);
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
