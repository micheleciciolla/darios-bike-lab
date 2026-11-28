/* Fulcrum Racing Zero (anteriore, freno a pattino): cerchio in alluminio 25 mm x 24,5 mm a sezione scatolata con pista frenante
   lavorata, 18 raggi radiali piatti in alluminio, mozzo sottile con flange piccole. Centro = mozzo, asse Z, senza gomma. */
CUSTOM['ruote/fulcrum-racing-zero'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats();
    const C = colorMat({color:0x161618, metalness:.2, roughness:.45, side:THREE.DoubleSide});
    const track = new THREE.MeshStandardMaterial({name:'pista_frenante', color:0xe2e2e2, metalness:.35, roughness:.3, side:THREE.DoubleSide});
    const blk = new THREE.MeshStandardMaterial({name:'nero_anodizzato', color:0x141414, metalness:.5, roughness:.4});
    const R = .318, inner = R - .025, hw = .01225, trackIn = .306, SEG = 160;

    // profilo (raggio, z) girato attorno all'asse; Lathe gira su Y, poi si porta su Z
    const lathe = (pts, mat)=>{
      const geo = new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0], p[1])), SEG);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    // corpo del cerchio: fianchi piatti fino alla pista, letto raggi con spigoli arrotondati
    g.add(lathe([[trackIn,-hw],[.2985,-hw],[.2955,-.0112],[.2938,-.0085],[.2931,-.004],[.2929,0],
                 [.2931,.004],[.2938,.0085],[.2955,.0112],[.2985,hw],[trackIn,hw]], C));
    // pista frenante lavorata (banda piatta 12 mm su ogni fianco) con tallone a uncino e canale per la gomma
    g.add(lathe([[trackIn-.0002,hw],[.3176,hw],[.318,.0119],[.318,.0094],[.3172,.0088],[.3158,.0088],
                 [.3125,.0062],[.3112,.002],[.3112,-.002],[.3125,-.0062],[.3158,-.0088],[.3172,-.0088],
                 [.318,-.0094],[.318,-.0119],[.3176,-hw],[trackIn-.0002,-hw]], track));
    // foro valvola in alto
    const valve = new THREE.Mesh(new THREE.CylinderGeometry(.0032,.0032,.02,12), blk);
    valve.position.set(0, R-.016, 0); g.add(valve);

    // mozzo anteriore: corpo sottile, flange piccole, tappi e perno (100 mm tra i forcellini)
    const cyl = (r, z0, z1, mat, n=28)=>{ const c = new THREE.Mesh(new THREE.CylinderGeometry(r, r, z1-z0, n), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const FZ = .028;
    cyl(.0105, -FZ, FZ, blk);
    [-1,1].forEach(sd=>{
      cyl(.019, sd*FZ-.0025, sd*FZ+.0025, blk, 36);
      cyl(.013, sd>0? FZ+.0025 : -FZ-.009, sd>0? FZ+.009 : -FZ-.0025, blk);
      cyl(.0085, sd>0? .0365 : -.046, sd>0? .046 : -.0365, m.metal);
      cyl(.0045, sd>0? .046 : -.05, sd>0? .05 : -.046, m.dark, 16);
    });

    // 18 raggi radiali a lama (3,5 x 1,2 mm), alternati sulle due flange, nipples sul letto del cerchio
    const N = 18, sw = .0035, st = .0012, rH = .0175, rN = inner + .0005;
    for(let i=0;i<N;i++){
      const a = Math.PI/2 + i/N*Math.PI*2, sd = i%2 ? 1 : -1;
      const ca = Math.cos(a), sa = Math.sin(a);
      const p0 = V(ca*rH, sa*rH, sd*FZ), p1 = V(ca*(rN-.006), sa*(rN-.006), sd*.0015);
      const dir = new THREE.Vector3().subVectors(p1, p0), L = dir.length(); dir.normalize();
      const tg = V(-sa, ca, 0); tg.sub(dir.clone().multiplyScalar(tg.dot(dir))).normalize();
      const nz = new THREE.Vector3().crossVectors(tg, dir);
      const sp = new THREE.Mesh(new THREE.BoxGeometry(sw, L, st), blk);
      sp.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(tg, dir, nz));
      sp.position.copy(p0).add(p1).multiplyScalar(.5); g.add(sp);
      // testa del raggio nella flangia
      const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0022,.0022,.004,10), blk);
      hd.position.copy(p0); hd.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(hd);
      // nipple (diametro 4 mm) che esce dal letto del cerchio
      const np = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0018,.008,10), track);
      np.position.set(ca*(rN-.003), sa*(rN-.003), sd*.0015);
      np.quaternion.setFromUnitVectors(V(0,1,0), V(ca, sa, 0)); g.add(np);
    }
    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
