/* DT Swiss ARC 1100 DICUT 50 (anteriore disc): cerchio in carbonio 50 mm a U tondo, 28-29 mm fuori e letto raggi largo 19 mm,
   24 raggi Aerolite incrociati in seconda su mozzo 240 straight-pull 100x12, Center Lock a sinistra (-Z), senza disco. */
CUSTOM['ruote/dt-swiss-arc-1100-dicut-50'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.2, roughness:.45});
    const R = .318, depth = .050, bed = R - depth, N = 24;

    // gira un profilo (raggio, z) attorno all'asse Z; il contorno va percorso in senso orario (fuori in giu', dentro in su)
    const lathe = (pts, mat, seg=128)=>{
      const geo = new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)), seg);
      geo.rotateX(Math.PI/2); return new THREE.Mesh(geo, mat);
    };
    const closeHalf = half => half.concat(half.slice(1, -1).reverse().map(([r,z])=>[r,-z]), [half[0]]);

    // cerchio: canale del tallone, gancio tondo, gradino di 2 mm dove inizia il fianco, fianchi bombati
    // (28 mm sotto il gancio, 29 mm a meta' altezza) che si chiudono tondi su un letto raggi largo 19 mm
    const rimHalf = [[.3125,0],[.3126,.0055],[.3131,.0088],[.3148,.0098],[.3172,.0099],[.3180,.0105],[.3181,.0116],
      [.3177,.0122],[.3168,.0124],[.3162,.0126],[.3158,.0134],[.3150,.0139],[.3120,.0141],[.3060,.0143],
      [.2990,.0145],[.2930,.0146],[.2870,.0144],[.2820,.0139],[.2780,.0131],[.2748,.0121],[.2724,.0110],
      [.2706,.0099],[.2694,.0089],[.2686,.0076],[.2682,.0060],[.2680,.0040],[bed,0]];
    g.add(lathe(closeHalf(rimHalf).reverse(), C, 160));

    // profili del mozzo scritti da +Z a -Z, poi girati perche' le facce guardino fuori
    // mozzo 240 straight-pull: flange da 42 mm spesse 4,5 mm a -26 e +32 mm (58 mm tra le flange),
    // corpo centrale da 17 mm raccordato a cono, tappi da 17 mm a +/-50 mm
    const zL = -.0260, zR = .0320, rF = .0210, tF = .00225;
    const flange = z => [[.0128,z+tF],[.0196,z+tF],[.0206,z+tF-.0006],[rF,z+tF-.0016],[rF,z-tF+.0016],
      [.0206,z-tF+.0006],[.0196,z-tF],[.0128,z-tF]];
    g.add(lathe([[.0060,.0500],[.0082,.0500],[.0086,.0496],[.0086,.0452],[.0104,.0450],[.0106,.0444],[.0106,.0400],
      [.0112,.0390],[.0118,zR+tF+.0010], ...flange(zR), [.0118,zR-tF-.0010],[.0100,zR-.0080],[.0088,zR-.0140],
      [.0085,.0120],[.0085,-.0080],[.0088,zL+.0130],[.0100,zL+.0075],[.0118,zL+tF+.0010], ...flange(zL),
      [.0122,zL-tF-.0008],[.0122,-.0360],[.0128,-.0368],[.0135,-.0398],[.0060,-.0398]].reverse(), m.dark, 64));

    // Center Lock: anello scanalato da 34 mm lungo 6 mm (-40/-46 mm), poi tappo da 17 mm che sporge fino a -50 mm
    g.add(lathe([[.0135,-.0398],[.0158,-.0398],[.0160,-.0402],[.0160,-.0456],[.0156,-.0460],[.0110,-.0460],
      [.0108,-.0464],[.0060,-.0464]].reverse(), m.metal, 64));
    for(let k=0;k<24;k++){ const a = (k+.5)/24*Math.PI*2, t = new THREE.Mesh(new THREE.BoxGeometry(.0013,.0024,.0056), m.metal);
      t.position.set(Math.cos(a)*.0162, Math.sin(a)*.0162, -.0429); t.rotation.z = a; g.add(t); }
    g.add(lathe([[.0060,-.0460],[.0086,-.0460],[.0086,-.0496],[.0082,-.0500],[.0060,-.0500]].reverse(), m.dark, 48));
    // foro passante da 12 mm visto dalle due estremita'
    [-1,1].forEach(sd=>{ const hole = new THREE.Mesh(new THREE.CircleGeometry(.006, 20), m.dark);
      hole.position.z = sd*.0502; hole.rotation.y = sd>0?0:Math.PI; g.add(hole); });

    // raggi Aerolite (2,3 x 0,9 mm al centro), lato largo nel piano della ruota
    const blade = (a, b, w, t, mat)=>{
      const d = new THREE.Vector3().subVectors(b, a), L = d.length(); d.normalize();
      const x = new THREE.Vector3().crossVectors(d, V(0,0,1)).normalize(), z = new THREE.Vector3().crossVectors(x, d);
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, L, t), mat);
      mesh.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, d, z));
      mesh.position.copy(a).add(b).multiplyScalar(.5); return mesh;
    };
    // 12 raggi per lato, incrocio in seconda: 60 gradi tra foro mozzo e foro cerchio, tiranti e spingenti alternati
    const rH = .0190, cross = 2*Math.PI*2/12, step = Math.PI*2/N, a0 = 7.5*Math.PI/180;
    for(let i=0;i<N;i++){
      const a = a0 + i*step - Math.PI/2, sd = i%2 ? -1 : 1, lead = (i>>1)%2 ? 1 : -1, zf = sd>0 ? zR : zL;
      const ah = a + lead*cross;
      const hub = V(Math.cos(ah)*rH, Math.sin(ah)*rH, zf), rim = V(Math.cos(a)*(bed+.001), Math.sin(a)*(bed+.001), sd*.0015);
      const dir = new THREE.Vector3().subVectors(rim, hub).normalize();
      // estremi tondi corti da 2 mm, il resto a lama
      g.add(tube(hub, hub.clone().addScaledVector(dir, .012), .001, m.metal));
      g.add(blade(hub.clone().addScaledVector(dir, .012), rim.clone().addScaledVector(dir, -.018), .0024, .0009, m.metal));
      g.add(tube(rim.clone().addScaledVector(dir, -.018), rim, .001, m.metal));
      // testa straight-pull nella sede della flangia e nipplo che sporge appena dal letto
      const head = new THREE.Mesh(new THREE.CylinderGeometry(.0019, .0019, .0030, 8), m.metal);
      head.position.copy(hub); head.quaternion.setFromUnitVectors(V(0,1,0), dir); g.add(head);
      g.add(tube(rim.clone().addScaledVector(dir, -.003), rim.clone().addScaledVector(dir, .004), .0015, m.dark));
    }

    // valvola tubeless in alto: solo il dado corto che sporge dal letto, tra due raggi
    g.add(tube(V(0,bed+.001,0), V(0,bed-.004,0), .0028, m.dark));
    g.add(tube(V(0,bed-.004,0), V(0,bed-.009,0), .0012, m.metal));

    attach(g, 'tire', V(0,0,0));
    return g;
  }
};
