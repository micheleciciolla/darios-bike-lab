/* Hunt 44 Aerodynamicist Disc (anteriore): cerchio in carbonio 44 mm a U arrotondata, 28,6 mm di larghezza massima,
   24 raggi a lama incrociati in seconda, mozzo a flange piccole con attacco disco a 6 fori. Centro = mozzo, asse Z. */
CUSTOM['ruote/hunt-44-aerodynamicist'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x121214, metalness:.15, roughness:.5, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x151515, metalness:.5, roughness:.4});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x1b1b1d, metalness:.4, roughness:.45});
    const nip = new THREE.MeshStandardMaterial({name:'nipples', color:0xc8c8c8, metalness:.8, roughness:.3});
    const R = .318, inner = R - .044, SEG = 180;

    // profilo (raggio, z) girato attorno all'asse; Lathe gira su Y, poi si porta su Z
    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    // mezza sezione dal lato +z: canale hookless, fianco bombato (max 14,3 mm a r 0,308), naso del letto raggi arrotondato
    const half = [[.3045,0],[.3062,.0045],[.3105,.0072],[.3108,.0104],[.3172,.0106],[.318,.0114],[.3178,.0128],
                  [.3168,.0136],[.3145,.0142],[.308,.0143],[.302,.0140],[.296,.0134],[.290,.0126],[.285,.0118]];
    // naso: quarto di ellisse da (0,285, 11,8 mm) a (0,274, 0), raggio circa 9-11 mm
    for(let k=1;k<=8;k++){ const t = k/8*Math.PI/2; half.push([inner + .011*Math.cos(t), .0118*Math.cos(t)]); }
    const prof = half.slice().concat(half.slice(0, -1).reverse().map(p=>[p[0], -p[1]]));
    g.add(lathe(prof, C));

    // foro valvola sul letto raggi, a ore 9
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.0034,.0034,.006,12), blk);
    valve.position.set(-(inner + .0015), 0, 0); valve.rotation.z = Math.PI/2; g.add(valve);

    // mozzo anteriore 100x12: corpo affusolato, flange piccole (sinistra lato disco piu' interna), tappi e foro perno passante
    const cyl = (r0, r1, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const FL = -.022, FR = .032, rF = .02;
    cyl(.0115, .0095, FL, 0, blk); cyl(.0095, .0115, 0, FR, blk);
    cyl(rF, rF, FL-.003, FL+.003, blk, 40); cyl(rF, rF, FR-.003, FR+.003, blk, 40);
    cyl(.012, .012, FR+.003, .046, blk); cyl(.0115, .0105, .046, .05, m.dark, 32);
    cyl(.0125, .0125, -.037, FL-.003, blk);
    // attacco disco 6 fori (BCD 44 mm) con le sei borchie delle viti, senza disco montato
    cyl(.016, .016, -.044, -.037, blk, 36);
    for(let i=0;i<6;i++){ const a = i/6*Math.PI*2 + Math.PI/6;
      const lobe = new THREE.Mesh(new THREE.CylinderGeometry(.0042,.0042,.007,14), blk);
      lobe.rotation.x = Math.PI/2; lobe.position.set(Math.cos(a)*.022, Math.sin(a)*.022, -.0405); g.add(lobe);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(.008,.008,.007), blk);
      arm.position.set(Math.cos(a)*.018, Math.sin(a)*.018, -.0405); arm.rotation.z = a; g.add(arm);
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(.0028,.0028,.004,6), m.metal);
      bolt.rotation.x = Math.PI/2; bolt.position.set(Math.cos(a)*.022, Math.sin(a)*.022, -.0455); g.add(bolt); }
    cyl(.0105, .0115, -.05, -.044, m.dark, 32);
    // foro del perno passante 12 mm visibile sui tappi
    [-1,1].forEach(sd=>{ const h = new THREE.Mesh(new THREE.CircleGeometry(.006, 20), new THREE.MeshStandardMaterial({name:'foro', color:0x050505, roughness:1}));
      h.position.z = sd*.0503; if(sd<0) h.rotation.y = Math.PI; g.add(h); });

    // 24 raggi a lama (2,3 x 0,9 mm) incrociati in seconda: 12 per lato, tiranti e spinti alternati
    const N = 24, sw = .0023, st = .0009, rH = rF - .002, rN = inner - .004, OFF = 2*4*Math.PI/N;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + (i + .5)/N*Math.PI*2, sd = i%2 ? 1 : -1, k = i>>1, dirA = k%2 ? 1 : -1;
      const ah = a + dirA*OFF, fz = sd>0 ? FR : FL;
      const ca = Math.cos(a), sa = Math.sin(a);
      const p0 = V(Math.cos(ah)*rH, Math.sin(ah)*rH, fz), p1 = V(ca*rN, sa*rN, sd*.0025);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      // lama orientata nel piano della ruota
      const tg = new THREE.Vector3().crossVectors(V(0,0,1), dir).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa del raggio nella flangia
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0024,.0024,.005,10), blk);
      hd.position.copy(p0); hd.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(hd);
      // nipple 12 mm che esce dal letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0019,.012,10), nip);
      np.position.copy(p1).add(dir.clone().multiplyScalar(.004));
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
