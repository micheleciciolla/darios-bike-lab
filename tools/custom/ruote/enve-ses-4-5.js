/* ENVE SES 4.5 (anteriore, disco): cerchio in carbonio 50 mm, sezione toroidale a U (31,5 mm al punto più largo,
   canale hookless 25 mm), 24 raggi a lama incrociati in seconda, mozzo ENVE compatto Center Lock senza disco. Centro = mozzo, asse Z. */
CUSTOM['ruote/enve-ses-4-5'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x1a1a1c, metalness:.15, roughness:.4, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x141416, metalness:.55, roughness:.38});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x1c1c1e, metalness:.6, roughness:.35});
    const R = .318, depth = .050, inner = R - depth, SEG = 180;

    // profilo (raggio, z) girato attorno all'asse; Lathe gira su Y, poi si porta su Z
    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    // mezza sezione (lato +z): letto raggi arrotondato 19 mm, pancia 31,5 mm a 12 mm dal tallone, tallone 3,5 mm, canale
    const half = [[inner,0],[inner+.0004,.0035],[inner+.0018,.0068],[inner+.0045,.0095],[inner+.009,.0122],
      [inner+.015,.0142],[inner+.022,.0153],[inner+.030,.0158],[R-.012,.01575],[R-.007,.0154],[R-.0035,.0148],
      [R-.0012,.0141],[R,.0134],[R,.0127],[R-.0006,.0125],[R-.0035,.0125],[R-.004,.0112],[R-.0042,.0095],
      [R-.0068,.007],[R-.0085,.0035],[R-.009,0]];
    const prof = half.concat(half.slice(0,-1).reverse().map(p=>[p[0],-p[1]]));
    g.add(lathe(prof, C));
    // foro valvola sul letto raggi
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.003,.003,.012,12), blk);
    valve.position.set(0, inner+.002, 0); g.add(valve);

    // mozzo anteriore ENVE: flange 44 mm (lato disco più interna), corpo che si assottiglia verso i tappi a 100 mm
    const FL = -.023, FR = .031, rF = .022;
    g.add(lathe([[.0062,-.050],[.0105,-.050],[.0105,-.046],[.0125,-.046],[.0125,-.042],
      [.0172,-.042],[.0172,-.031],[.0135,-.031],[.0135,FL-.004],[rF,FL-.003],[rF,FL+.003],[.0135,FL+.004],
      [.0115,-.012],[.0105,0],[.0105,.012],[.0115,FR-.009],[.0135,FR-.004],[rF,FR-.003],[rF,FR+.003],
      [.0135,FR+.004],[.0118,.040],[.0112,.046],[.0105,.046],[.0105,.050],[.0062,.050]], blk, 48));
    // scanalature Center Lock (senza disco montato)
    for(let i=0;i<12;i++){ const a=i/12*Math.PI*2, t=new THREE.Mesh(new THREE.BoxGeometry(.0025,.0025,.011), blk);
      t.position.set(Math.cos(a)*.0176, Math.sin(a)*.0176, -.0365); t.rotation.z=a; g.add(t); }
    // perno passante 12 mm
    const ax = new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.101,16), m.dark); ax.rotation.x = Math.PI/2; g.add(ax);

    // 24 raggi a lama (2,2 x 0,9 mm) incrociati in seconda: sulla flangia sfasati di 60°, tirati e spinti alternati per lato
    const N = 24, sw = .0022, st = .0009, rN = inner + .0045, X = 2*2*Math.PI/N, rH = rF*.9;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + i/N*Math.PI*2, sd = i%2 ? 1 : -1, dirn = (i>>1)%2 ? 1 : -1;
      const ah = a + dirn*X, zf = sd>0 ? FR : FL;
      const p0 = V(Math.cos(ah)*rH, Math.sin(ah)*rH, zf);
      const p1 = V(Math.cos(a)*rN, Math.sin(a)*rN, sd*.0018);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = new THREE.Vector3().crossVectors(V(0,0,1), dir).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa straight-pull nella flangia
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.005,10), blk);
      hd.position.copy(p0).addScaledVector(dir, .002); hd.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(hd);
      // nipple esterno (4 mm) che sporge dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.002,.0016,.009,10), blk);
      np.position.set(Math.cos(a)*(inner-.0005), Math.sin(a)*(inner-.0005), sd*.0018);
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
