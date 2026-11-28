/* Shimano Dura-Ace C50 (WH-R9270, anteriore disc): cerchio in carbonio 50 mm, largo 28 mm fuori e 21 mm dentro,
   24 raggi a lama tangenziali incrociati (12 per lato) su mozzo 100x12 a flange piccole, interfaccia Center Lock a sinistra. */
CUSTOM['ruote/shimano-dura-ace-c50'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.25, roughness:.42});
    const R = .318, depth = .050, bed = R - depth, N = 24;

    // gira un profilo (raggio, z) attorno all'asse Z
    const lathe = (pts, mat, seg=128)=>{
      const geo = new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    const closeHalf = half => half.concat(half.slice(1, -1).reverse().map(([r,z])=>[r,-z]), [half[0]]);

    // cerchio: canale del tallone, spalle tonde larghe 28 mm, fianchi che si stringono fino al letto dei raggi arrotondato
    const rimHalf = [[.3122,0],[.3125,.0055],[.3133,.0092],[.3142,.0105],[.3176,.0105],[.3181,.0112],[.3178,.0122],
      [.3160,.0130],[.3120,.0136],[.3050,.0140],[.2980,.0139],[.2910,.0133],[.2840,.0121],[.2780,.0103],
      [.2735,.0081],[.2703,.0057],[.2687,.0032],[.2681,.0012],[bed,0]];
    g.add(lathe(closeHalf(rimHalf).reverse(), C, 160));

    // mozzo: corpo stretto che si allarga verso le flange (passo flange 66 mm), tappi 100 mm sull'asse da 12 mm
    const zF = .033, rH = .022;
    g.add(lathe(closeHalf([[.0068,0],[.0068,.0405],[.0110,.0405],[.0118,.036],[.0150,.030],[.0128,.024],[.0112,.016],[.0106,0]]).reverse(), m.dark, 40));
    [-1,1].forEach(sd=>{
      const cap = lathe([[.0062,sd*.0405],[.0062,sd*.0500],[.0098,sd*.0500],[.0108,sd*.0490],[.0108,sd*.0405]], m.metal, 32);
      g.add(cap);
      const hole = new THREE.Mesh(new THREE.CircleGeometry(.006, 20), m.dark); hole.position.z = sd*.0498; hole.rotation.y = sd>0?0:Math.PI; g.add(hole);
    });
    // flange a sei lobi, ognuno porta la testa di due raggi dritti
    const lobe = th => .0142 + .0108*Math.pow(Math.abs(Math.cos(3*th)), .55);
    [-1,1].forEach(sd=>{
      const th0 = (sd<0 ? 7.5 : -7.5)*Math.PI/180, pts = [];
      for(let k=0;k<96;k++){ const t = k/96*Math.PI*2, r = lobe(t - th0); pts.push(new THREE.Vector2(Math.cos(t)*r, Math.sin(t)*r)); }
      const sh = new THREE.Shape(pts);
      const geo = new THREE.ExtrudeGeometry(sh, {depth:.0045, bevelEnabled:true, bevelThickness:.0008, bevelSize:.0008, bevelSegments:2, curveSegments:4});
      geo.translate(0, 0, sd*zF - .00225);
      g.add(new THREE.Mesh(geo, m.dark));
    });
    // Center Lock (lato sinistro, -Z): mozzetto scanalato senza disco
    const spl = lathe([[.0118,-.0395],[.0172,-.0395],[.0180,-.0402],[.0180,-.0455],[.0172,-.0462],[.0118,-.0462]].reverse(), m.metal, 48);
    g.add(spl);
    for(let k=0;k<24;k++){ const a = k/24*Math.PI*2, b = new THREE.Mesh(new THREE.BoxGeometry(.0022,.0016,.0058), m.metal);
      b.position.set(Math.cos(a)*.0185, Math.sin(a)*.0185, -.0428); b.rotation.z = a; g.add(b); }

    // raggi a lama (2,3 x 0,9 mm), lato largo nel piano della ruota; tangenziali, 45° tra lobo del mozzo e foro del cerchio
    // ogni lobo porta un raggio che tira e uno che spinge, appena sfalsati perché si incrocino fuori dalla flangia
    const blade = (a, b, w, t, mat)=>{
      const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.normalize();
      const x = new THREE.Vector3().crossVectors(d, V(0,0,1)).normalize(), z = new THREE.Vector3().crossVectors(x, d);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, L, t), mat);
      mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
      mesh.position.copy(a).add(b).multiplyScalar(.5); return mesh;
    };
    const cross = 45*Math.PI/180, step = Math.PI*2/N, a0 = 7.5*Math.PI/180;
    for(let i=0;i<N;i++){
      const a = a0 + i*step - Math.PI/2, sd = i%2 ? -1 : 1, lead = (i>>1)%2 ? 1 : -1;
      const ah = a + lead*(cross - 4*Math.PI/180);
      const hub = V(Math.cos(ah)*rH, Math.sin(ah)*rH, sd*zF), rim = V(Math.cos(a)*(bed+.002), Math.sin(a)*(bed+.002), sd*.0015);
      g.add(blade(hub, rim, .0023, .0009, m.dark));
      // nipplo esterno sul letto dei raggi
      const dir = new THREE.Vector3().subVectors(hub, rim).normalize();
      g.add(tube(rim.clone().addScaledVector(dir, -.002), rim.clone().addScaledVector(dir, .010), .0017, m.metal));
    }

    // valvola in basso, tra due raggi, verso il mozzo
    const vb = bed + .001;
    g.add(tube(V(0,-vb,0), V(0,-(vb-.022),0), .003, m.metal));
    g.add(tube(V(0,-(vb-.004),0), V(0,-(vb-.010),0), .0042, m.dark));
    g.add(tube(V(0,-(vb-.022),0), V(0,-(vb-.034),0), .0013, m.metal));

    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
