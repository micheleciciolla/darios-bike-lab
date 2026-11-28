/* Roval Rapide CLX II (anteriore, disco): cerchio in carbonio hookless 51 mm a profilo smussato (35 mm di larghezza
   a metà altezza, canale 21 mm, letto raggi arrotondato), 18 raggi straight-pull a coppie, mozzo nero Center Lock a sinistra. */
CUSTOM['ruote/roval-rapide-clx-ii'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x26262a, metalness:.15, roughness:.45, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x121214, metalness:.55, roughness:.35, side:THREE.DoubleSide});
    const spk = new THREE.MeshStandardMaterial({name:'raggi', color:0x18181a, metalness:.65, roughness:.3});
    const alu = new THREE.MeshStandardMaterial({name:'alluminio', color:0x9a9a9e, metalness:.85, roughness:.3});
    const R = .318, depth = .051, bed = R - depth, SEG = 160;

    const lathe = (pts, mat, seg=SEG)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), seg);
      geo.rotateX(Math.PI/2); const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    };
    const cyl = (r, z0, z1, mat, n=32)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };

    // fianco: bordo tallone arrotondato (29 mm), pancia 35 mm a metà altezza, letto raggi largo con raggio ~12 mm
    const flank = new THREE.SplineCurve([
      new THREE.Vector2(R, .0128), new THREE.Vector2(R-.0012, .0142), new THREE.Vector2(R-.005, .0152),
      new THREE.Vector2(.303, .0166), new THREE.Vector2(.293, .0175), new THREE.Vector2(.283, .0172),
      new THREE.Vector2(.276, .0158), new THREE.Vector2(.2715, .0130), new THREE.Vector2(.2685, .0090),
      new THREE.Vector2(.2673, .0045), new THREE.Vector2(bed, 0)
    ]).getPoints(28).map(p=>[p.x, p.y]);
    // canale hookless 21 mm con sedi del tallone e pozzetto centrale
    const channel = [[R, .0105], [R-.0006, .0104], [R-.0035, .0102], [R-.0042, .0080], [R-.0055, .0050],
                     [R-.0062, .002], [R-.0062, 0]];
    const half = channel.slice().reverse().concat(flank);
    lathe(half.concat(half.slice(0, -1).reverse().map(p=>[p[0], -p[1]])), C);

    // valvola Presta in basso, nel varco largo fra due coppie di raggi: sporge 30 mm verso il mozzo
    const vb = new THREE.Mesh(new THREE.CylinderGeometry(.003, .003, .018, 14), alu); vb.position.set(0, -(bed - .009 + .001), 0); g.add(vb);
    const vn = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0042, .003, 6), alu); vn.position.set(0, -(bed - .0015), 0); g.add(vn);
    const vt = new THREE.Mesh(new THREE.CylinderGeometry(.0013, .0016, .012, 10), alu); vt.position.set(0, -(bed - .024), 0); g.add(vt);
    const vc = new THREE.Mesh(new THREE.CylinderGeometry(.0022, .0022, .003, 10), blk); vc.position.set(0, -(bed - .0285), 0); g.add(vc);

    // mozzo anteriore (interni DT 240): corpo a gradini, flange straight-pull 44 mm, tappi a 100 mm, perno passante 12 mm
    const FL = -.024, FR = .031, rF = .022;
    lathe([[.0065,-.050],[.0105,-.050],[.0105,-.0455],[.0135,-.0455],[.0135,-.0425],[.0160,-.0425],
      [.0160,FL-.0055],[.0185,FL-.0045],[rF+.003,FL-.003],[rF+.004,FL],[rF+.003,FL+.003],[.0175,FL+.0055],
      [.0150,FL+.010],[.0140,0],[.0150,FR-.010],[.0175,FR-.0055],[rF+.003,FR-.003],[rF+.004,FR],
      [rF+.003,FR+.003],[.0185,FR+.0045],[.0160,FR+.0065],[.0150,.040],[.0135,.0425],[.0135,.0455],
      [.0105,.0455],[.0105,.050],[.0065,.050]], blk, 64);
    // anello tappi in alluminio e foro del perno
    [-1, 1].forEach(sd=>{
      const ring = new THREE.Mesh(new THREE.RingGeometry(.0068, .0102, 32), alu); ring.position.z = sd*.0502; if(sd<0) ring.rotation.y = Math.PI; g.add(ring);
      const h = new THREE.Mesh(new THREE.CircleGeometry(.0066, 24), m.dark); h.position.z = sd*.0499; if(sd<0) h.rotation.y = Math.PI; g.add(h);
    });
    // Center Lock (lato sinistro, -Z): mozzetto scanalato con ghiera filettata, senza disco
    cyl(.0185, -.0425, -.035, blk, 48);
    for(let k=0;k<24;k++){ const a = k/24*Math.PI*2;
      const t = new THREE.Mesh(new THREE.BoxGeometry(.0025, .0018, .0075), blk);
      t.position.set(Math.cos(a)*.0192, Math.sin(a)*.0192, -.0388); t.rotation.z = a + Math.PI/2; g.add(t); }
    lathe([[.0165,-.0455],[.0225,-.0455],[.0225,-.0425],[.0165,-.0425]], blk, 48);
    for(let k=0;k<12;k++){ const a = k/12*Math.PI*2;
      const n = new THREE.Mesh(new THREE.BoxGeometry(.003, .0024, .0032), alu);
      n.position.set(Math.cos(a)*.0222, Math.sin(a)*.0222, -.0440); n.rotation.z = a; g.add(n); }

    // 18 raggi a lama straight-pull a coppie (18° nella coppia, 22° fra le coppie), incrociati poco fuori dal mozzo
    const N = 18, PH = 28*Math.PI/180, sw = .0022, st = .0009, rr = bed - .004;
    for(let i=0;i<N;i++){
      const p = i>>1, inPair = i%2, d2 = 9*Math.PI/180;
      const a = Math.PI/2 + p*Math.PI*2/9 + (inPair ? d2 : -d2);
      const sd = (inPair + p)%2 ? 1 : -1, dirn = inPair ? -1 : 1;
      const ah = a + dirn*PH, zh = sd>0 ? FR : FL, zr = sd*.0025;
      const p0 = V(Math.cos(ah)*(rF+.003), Math.sin(ah)*(rF+.003), zh), p1 = V(Math.cos(a)*rr, Math.sin(a)*rr, zr);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = new THREE.Vector3().crossVectors(dir, V(0, 0, 1)).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), spk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // sede straight-pull sulla flangia
      const lug = new THREE.Mesh(new THREE.BoxGeometry(.006, .005, .007), blk);
      lug.position.set(Math.cos(ah)*(rF+.003), Math.sin(ah)*(rF+.003), zh); lug.rotation.z = ah; g.add(lug);
      // nipple esterno sul letto raggi
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .002, .007, 10), spk);
      np.position.copy(V(Math.cos(a)*(bed-.0025), Math.sin(a)*(bed-.0025), zr*.8));
      np.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
