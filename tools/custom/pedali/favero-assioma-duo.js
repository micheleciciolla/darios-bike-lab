/* Favero Assioma Duo: corpo a telaio aperto (asola dietro, grande finestra a D nell'anello anteriore sfaccettato),
   piastra in acciaio a clessidra, attacco posteriore alto con cerniera e registro, pod del misuratore a tamburo
   con flangia, collo stretto e filetto 9/16" in vista. Origine sulla pedivella, pedale destro verso +Z.
   La foto del catalogo è specchiata (la scritta sul pod si legge al contrario): qui il retro è a -X come sulla bici. */
CUSTOM['pedali/favero-assioma-duo'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.12, roughness:.55});
    const S = m.metal.clone(); S.name = 'acciaio'; S.color.set(0xc2c2be); S.metalness = .5; S.roughness = .32;
    const T = m.metal;
    const D = m.dark;
    // coordinate prese dalla foto vista dall'alto (px), 5,4 px/mm; asse dell'alberino a u = 284, filetto che finisce a v = 600
    const K = 5400, X = u => (u-284)/K, Zp = v => (600-v)/K;
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));

    // contorno poligonale con spigoli raccordati (r in metri)
    function rounded(path, pts, r){
      const q = pts.map(P2), n = q.length;
      for(let i=0;i<n;i++){
        const a = q[(i+n-1)%n], b = q[i], c = q[(i+1)%n];
        const da = a.clone().sub(b), dc = c.clone().sub(b), ra = Math.min(r, da.length()*.45), rc = Math.min(r, dc.length()*.45);
        const p1 = b.clone().add(da.normalize().multiplyScalar(ra)), p2 = b.clone().add(dc.normalize().multiplyScalar(rc));
        if(i===0) path.moveTo(p1.x,p1.y); else path.lineTo(p1.x,p1.y);
        path.quadraticCurveTo(b.x,b.y,p2.x,p2.y);
      }
      path.closePath(); return path;
    }
    // estrusione lungo +Y da y0 a y1 con smusso dentro il contorno; drop(x) abbassa il piano superiore
    function slab(shape, y0, y1, bev, mat, drop, segs){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:segs||2, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(drop){ const p = geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)-drop(p.getX(i))*Math.min(1,Math.max(0,(p.getY(i)-y0)/t))); }
      geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    const cylZ = (r0, r1, z0, z1, mat, x=0, y=0, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.set(x, y, (z0+z1)/2); g.add(c); return c; };
    // l'anello anteriore scende di ~2 mm verso la punta
    const drop = x => x > X(390) ? (x-X(390))*.07 : 0;

    // telaio: anello anteriore quasi esagonale, bracci posteriori fino alla cerniera
    const frame = rounded(new THREE.Shape(), [[100,16],[250,9],[381,6],[505,60],[556,118],[567,194],[555,262],
      [505,302],[381,362],[340,364],[250,366],[100,362],[94,190]], .0025);
    frame.holes.push(rounded(new THREE.Path(), [[160,86],[214,84],[218,190],[214,298],[160,296]], .0025));      // asola posteriore
    frame.holes.push(rounded(new THREE.Path(), [[350,114],[372,74],[488,116],[522,154],[528,206],[512,248],
      [376,306],[350,262],[343,190]], .003));                                                         // finestra a D
    slab(frame, -.0062, .0066, .0035, B, drop, 2);
    // faccette sul bordo esterno dell'anello: piano superiore ristretto, smusso piatto
    const lip = rounded(new THREE.Shape(), [[395,14],[500,64],[548,120],[558,194],[547,258],[500,296],[395,352],
      [395,316],[496,272],[518,248],[535,206],[530,150],[496,108],[395,50]], .0015);
    slab(lip, .004, .0078, .002, B, drop, 1);

    // piastra in acciaio a clessidra con tacca a V sul lato posteriore
    const plate = rounded(new THREE.Shape(), [[236,10],[382,10],[359,56],[341,112],[334,188],[341,262],[359,319],[382,360],
      [236,360],[240,295],[289,241],[289,228],[250,213],[250,162],[289,147],[289,134],[240,80]], .0018);
    slab(plate, .0055, .0086, .0007, S);
    [[306,62],[306,312]].forEach(([u,v])=>{ const h = new THREE.Mesh(new THREE.CylinderGeometry(.0016,.0016,.0008,12), D);
      h.position.set(X(u), .0084, Zp(v)); g.add(h); });

    // attacco posteriore: guscio alto sfaccettato, cappello superiore, registro della tensione
    const HO = [[25,59],[59,39],[131,37],[156,56],[166,81],[166,294],[156,325],[131,344],[59,344],[25,312],[9,275],[6,188],[9,112]];
    slab(rounded(new THREE.Shape(), HO, .004), -.008, .0115, .004, B, null, 2);
    slab(rounded(new THREE.Shape(), [[40,72],[66,56],[128,54],[150,78],[150,298],[128,326],[66,326],[40,306],[26,272],[24,188],[26,108]], .004),
      .009, .0158, .0025, B, null, 1);
    const reg = new THREE.Mesh(new THREE.BoxGeometry(X(100)-X(31), .003, Zp(166)-Zp(216)), D); reg.position.set((X(31)+X(100))/2, .0145, Zp(191)); g.add(reg);
    const scr = new THREE.Mesh(new THREE.CylinderGeometry(.0034,.0034,.008,16), T); scr.rotation.z = Math.PI/2; scr.position.set(X(58), .0118, Zp(191)); g.add(scr);
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(.0045,.0045,.004,16), D); knob.rotation.z = Math.PI/2; knob.position.set(X(4), .002, Zp(191)); g.add(knob);
    // cerniera: perno lungo Z e due occhioli ai bordi del pedale
    cylZ(.0022, .0022, Zp(368), Zp(8), T, X(131), .001, 12);
    cylZ(.0047, .0047, Zp(40), Zp(8), D, X(131), .001, 20);
    cylZ(.0047, .0047, Zp(370), Zp(338), D, X(131), .001, 20);
    // molle della cerniera viste nell'asola
    [[92,86],[298,292]].forEach(([v0,v1])=>{ for(let k=0;k<3;k++){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0028,.0007,6,14), T);
      t.position.set(X(170), .001, Zp(v0+(v1-v0)*(k/2)) ); g.add(t); } });

    // pod del misuratore: filetto 9/16", collarino, flangia, tamburo, collo verso il corpo
    cylZ(.0068, .0068, 0, Zp(520), T, 0, 0, 24);
    for(let z=.001; z<Zp(520)-.0005; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.007,.0005,3,20), T); t.position.z = z; g.add(t); }
    cylZ(.0094, .0094, Zp(520), Zp(507), D, 0, 0, 32);
    const ring = new THREE.MeshStandardMaterial({name:'pod-ring', color:0x3a4440, metalness:.2, roughness:.35});
    cylZ(.0198, .0198, Zp(507), Zp(497), ring, 0, 0, 48);
    cylZ(.019, .019, Zp(497), Zp(420), D, 0, 0, 48);
    const top = new THREE.Mesh(new THREE.TorusGeometry(.0165, .0025, 10, 48), D); top.position.z = Zp(420); g.add(top);
    cylZ(.0165, .0165, Zp(420), Zp(405), D, 0, 0, 48);
    cylZ(.0102, .0102, Zp(405), Zp(360), D, 0, 0, 32);
    // guscio dell'alberino sotto il corpo fino a metà pedale
    cylZ(.0088, .0088, Zp(360), Zp(150), B, 0, -.001, 28);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0088, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B);
    end.rotation.x = Math.PI/2; end.position.set(0, -.001, Zp(150)); g.add(end);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.0013,8,8), new THREE.MeshStandardMaterial({name:'led', color:0x4fd16b, emissive:0x4fd16b}));
    led.position.set(.012, .014, Zp(440)); g.add(led);

    attach(g, 'cleat', V(X(300), .0086, Zp(190)));
    return g;
  }
};
