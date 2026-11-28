/* DT Swiss ARC 1100 DICUT 50 (anteriore disc): cerchio in carbonio 50 mm a profilo a U, largo 28 mm fuori e 20 mm dentro,
   24 raggi Aerolite dritti incrociati in seconda su mozzo 240 straight-pull 100x12, Center Lock a sinistra, senza disco. */
CUSTOM['ruote/dt-swiss-arc-1100-dicut-50'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.2, roughness:.45});
    const R = .318, depth = .050, bed = R - depth, N = 24;

    // gira un profilo (raggio, z) attorno all'asse Z
    const lathe = (pts, mat, seg=128)=>{
      const geo = new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    const closeHalf = half => half.concat(half.slice(1, -1).reverse().map(([r,z])=>[r,-z]), [half[0]]);

    // cerchio: canale del tallone (20 mm dentro, 5,5 mm fondo) tra due ganci sottili, fianchi bombati a 28 mm, letto raggi tondo
    const rimHalf = [[.3125,0],[.3126,.0060],[.3130,.0090],[.3140,.0100],[.3172,.0100],[.3180,.0106],[.3180,.0124],
      [.3172,.0134],[.3150,.0140],[.3080,.0143],[.3000,.0143],[.2920,.0139],[.2850,.0130],[.2790,.0118],
      [.2745,.0106],[.2712,.0091],[.2692,.0071],[.2683,.0045],[.2680,.0020],[bed,0]];
    g.add(lathe(closeHalf(rimHalf).reverse(), C, 160));

    // mozzo 240: corpo che si stringe a 20 mm tra le flange, flange tonde da 40 mm a +/-30,5 mm, tappi da 24 mm a +/-50 mm
    const zF = .0305, rH = .0195;
    g.add(lathe(closeHalf([[.0068,0],[.0068,.0440],[.0100,.0440],[.0104,.0360],[.0112,.0330],[.0118,.0290],
      [.0112,.0250],[.0104,.0200],[.0100,.0100],[.0100,0]]).reverse(), m.dark, 40));
    [-1,1].forEach(sd=>{
      // flangia: disco con bordo arrotondato, le teste dei raggi entrano di lato nelle fessure
      g.add(lathe([[.0110,sd*(zF-.0028)],[.0195,sd*(zF-.0028)],[.0206,sd*(zF-.0018)],[.0210,sd*zF],
        [.0206,sd*(zF+.0018)],[.0195,sd*(zF+.0028)],[.0110,sd*(zF+.0028)]].reverse()[sd>0?"slice":"reverse"](), m.dark, 48));
      // tappo terminale e foro passante da 12 mm
      g.add(lathe([[.0062,sd*.0440],[.0120,sd*.0440],[.0120,sd*.0485],[.0112,sd*.0500],[.0062,sd*.0500]][sd>0?"slice":"reverse"](), m.metal, 32));
      const hole = new THREE.Mesh(new THREE.CircleGeometry(.006, 20), m.dark); hole.position.z = sd*.0502; hole.rotation.y = sd>0?0:Math.PI; g.add(hole);
    });
    // Center Lock (lato sinistro, -Z): mozzetto scanalato da 40 mm con ghiera, senza disco
    g.add(lathe([[.0110,-.0410],[.0190,-.0410],[.0200,-.0418],[.0200,-.0482],[.0190,-.0490],[.0110,-.0490]].reverse(), m.metal, 48));
    for(let k=0;k<12;k++){ const a = k/12*Math.PI*2, b = new THREE.Mesh(new THREE.BoxGeometry(.0030,.0020,.0050), m.dark);
      b.position.set(Math.cos(a)*.0198, Math.sin(a)*.0198, -.0465); b.rotation.z = a; g.add(b); }

    // raggi Aerolite (2,3 x 0,9 mm al centro), lato largo nel piano della ruota
    const blade = (a, b, w, t, mat)=>{
      const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.normalize();
      const x = new THREE.Vector3().crossVectors(d, V(0,0,1)).normalize(), z = new THREE.Vector3().crossVectors(x, d);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, L, t), mat);
      mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
      mesh.position.copy(a).add(b).multiplyScalar(.5); return mesh;
    };
    // 12 raggi per lato, incrocio in seconda: 60 gradi tra foro mozzo e foro cerchio, tiranti e spingenti alternati
    const cross = 2*Math.PI*2/12, step = Math.PI*2/N, a0 = 7.5*Math.PI/180;
    for(let i=0;i<N;i++){
      const a = a0 + i*step - Math.PI/2, sd = i%2 ? -1 : 1, lead = (i>>1)%2 ? 1 : -1;
      const ah = a + lead*cross;
      const hub = V(Math.cos(ah)*rH, Math.sin(ah)*rH, sd*zF), rim = V(Math.cos(a)*(bed+.002), Math.sin(a)*(bed+.002), sd*.0015);
      const dir = new THREE.Vector3().subVectors(rim, hub).normalize();
      // estremi tondi da 2 mm, parte centrale a lama
      g.add(tube(hub, hub.clone().addScaledVector(dir, .02), .001, m.metal));
      g.add(blade(hub.clone().addScaledVector(dir, .02), rim.clone().addScaledVector(dir, -.03), .0023, .0009, m.metal));
      g.add(tube(rim.clone().addScaledVector(dir, -.03), rim, .001, m.metal));
      // testa del raggio nella fessura della flangia e nipplo nascosto nel cerchio
      const head = new THREE.Mesh(new THREE.SphereGeometry(.0018, 8, 6), m.metal); head.position.copy(hub); g.add(head);
      g.add(tube(rim.clone().addScaledVector(dir, -.002), rim.clone().addScaledVector(dir, .006), .0016, m.dark));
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
