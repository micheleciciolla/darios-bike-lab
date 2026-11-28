/* Wahoo Speedplay Zero: pedale a "lecca-lecca" bifacciale. Corpo a lente da 47 mm: piastra inox bombata con smusso
   sul bordo, anello esterno in gomma, inserto a clessidra scuro con vite Torx e perno; alberino inox tornito e rastremato
   con spallamento svasato e filetto 9/16". Origine sul foro della pedivella, filetto da z=0, corpo verso +Z. */
CUSTOM['pedali/wahoo-speedplay-zero'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.7});
    const S = m.metal; S.color.set(0xc9c7c2); S.metalness = .8; S.roughness = .32;
    const T = S.clone(); T.name = 'filetto'; T.color.set(0x9c9a96); T.roughness = .5;
    const zc = .072;                                   // centro del corpo sull'asse
    const V2 = (a,b) => new THREE.Vector2(a,b);

    // alberino: profilo (raggio, z) girato attorno a Z
    const lathe = (pts, mat, seg=40) => {
      const geo = new THREE.LatheGeometry(pts.map(([r,z])=>V2(r,z)), seg); geo.rotateX(Math.PI/2);
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    };
    lathe([[0,0],[.0066,0],[.00715,.0006],[.00715,.0112],[.0068,.0118],[.0068,.0122]], T);
    for(let z=.0014; z<.0112; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.00712, .00042, 4, 28), T); t.position.z = z; g.add(t); }
    // spallamento a 19,5 mm, gola concava verso il fusto da 11 mm, poi si allarga a 13 mm sotto il corpo
    const prof = [[.0068,.0122],[.0094,.0124],[.0098,.0132],[.0097,.0150],[.0092,.0160]];
    for(let i=1;i<=8;i++){ const t = i/8; prof.push([.0092-(.0092-.0058)*Math.sin(t*Math.PI/2), .016+t*.009]); }
    prof.push([.0056,.032],[.0059,.040],[.0063,.0460],[.0066,.0490],[.0066,.074],[0,.074]);
    lathe(prof, S);
    // colletto dove l'alberino entra nel corpo, dentro la tacca dell'anello
    lathe([[0,.0462],[.0068,.0462],[.0076,.0470],[.0080,.0484],[.0080,.0520],[0,.0520]], C, 32);

    // corpo a lente bifacciale, asse Y = normale alle facce
    const R = .0234, Rp = .0216;
    const ring = [];                                   // anello in gomma: sezione a C che abbraccia la piastra
    for(let i=0;i<=16;i++){ const a = -Math.PI/2 + i/16*Math.PI; ring.push(V2(Rp - .0012 + (R-Rp+.0012)*Math.cos(a), .0058*Math.sin(a))); }
    const ringIn = [V2(Rp-.0012,.0058), V2(Rp-.0016,.0060), V2(Rp-.0016,-.0060), V2(Rp-.0012,-.0058)];
    const rg = new THREE.LatheGeometry(ring.concat([ringIn[0], ringIn[1], ringIn[2], ringIn[3], ring[0]]), 64);
    const rm = new THREE.Mesh(rg, C); rm.position.z = zc; g.add(rm);
    // piastra inox bombata: piano centrale, smusso largo ~3,5 mm verso il bordo
    const plate = [V2(0,.0080),V2(.0150,.0078),V2(.0172,.0075),V2(.0180,.0073),V2(.0200,.0066),V2(.0212,.0060),V2(Rp-.0004,.0055),V2(Rp-.0004,-.0055),
      V2(.0212,-.0060),V2(.0200,-.0066),V2(.0180,-.0073),V2(.0172,-.0075),V2(.0150,-.0078),V2(0,-.0080)];
    const pg = new THREE.LatheGeometry(plate, 64);
    const pm = new THREE.Mesh(pg, S); pm.position.z = zc; g.add(pm);
    // filo lucido tra piano e smusso
    const edge = new THREE.Mesh(new THREE.TorusGeometry(.0176, .00035, 4, 64), S); edge.rotation.x = Math.PI/2;

    // inserto a clessidra: 24 mm lungo X, 32 mm lungo Z, vita da ~13 mm per i due incavi laterali
    const W = .0122, L = .0162, Wn = .0054, vn = .0098, a = W-Wn, Rn = (a*a+vn*vn)/(2*a);
    const right = [];                                  // lato +X da sopra a sotto, in (x, v) con v lungo Z
    right.push([0,L],[W-.0050,L-.0004],[W-.0012,L-.0022],[W,L-.0055],[W-.0002,vn+.0006],[W-.0009,vn-.0001]);
    for(let i=1;i<16;i++){ const v = (vn-.0003) - 2*(vn-.0003)*i/16; right.push([Wn+Rn-Math.sqrt(Rn*Rn-v*v), v]); }
    right.push([W-.0009,-vn+.0001],[W-.0002,-vn-.0006],[W,-L+.0055],[W-.0012,-L+.0022],[W-.0050,-L+.0004],[0,-L]);
    let poly = right.concat(right.slice(1,-1).reverse().map(([x,v])=>[-x,v]));
    for(let k=0;k<1;k++){ const q = []; poly.forEach((p,i)=>{ const n = poly[(i+1)%poly.length];
      q.push([.75*p[0]+.25*n[0], .75*p[1]+.25*n[1]], [.25*p[0]+.75*n[0], .25*p[1]+.75*n[1]]); }); poly = q; }
    const hg = new THREE.Shape(poly.map(([x,v])=>V2(x,-v)));   // dopo rotateX(-90°) la y della forma diventa -z

    // fori nella forma per le teste di vite: la vite Torx sta a +X dentro l'incavo, il perno a -X
    const face = sy => {
      const f = new THREE.Group();
      const ig = new THREE.ExtrudeGeometry(hg, {depth:.0012, bevelEnabled:true, bevelThickness:.0003, bevelSize:.0004, bevelSegments:2, curveSegments:4});
      ig.rotateX(-Math.PI/2); ig.translate(0, .0073, 0); f.add(new THREE.Mesh(ig, m.dark));
      // cornice leggermente ribassata attorno all'inserto
      const fr = new THREE.ExtrudeGeometry(hg, {depth:.0002, bevelEnabled:true, bevelThickness:.0001, bevelSize:.0009, bevelSegments:1, curveSegments:4});
      fr.rotateX(-Math.PI/2); fr.translate(0, .0079, 0);
      f.add(new THREE.Mesh(fr, new THREE.MeshStandardMaterial({name:'inox_scuro', color:0x6e6d6a, metalness:.8, roughness:.4})));
      // vite Torx da 8 mm con impronta a stella
      const sx = .0128, sz = .0005;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(.0039, .0041, .0012, 28), S); head.position.set(sx, .0084, sz); f.add(head);
      const st = new THREE.Shape(); for(let i=0;i<12;i++){ const r = i%2 ? .0009 : .00155, t = i*Math.PI/6; i ? st.lineTo(r*Math.cos(t), r*Math.sin(t)) : st.moveTo(r, 0); }
      const sg = new THREE.ExtrudeGeometry(st, {depth:.0004, bevelEnabled:false}); sg.rotateX(-Math.PI/2); sg.translate(sx, .00895, sz);
      f.add(new THREE.Mesh(sg, m.dark));
      // perno da 5 mm con anello
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(.0021, .0023, .0010, 20), S); pin.position.set(-.0122, .0083, 0); f.add(pin);
      const pr = new THREE.Mesh(new THREE.TorusGeometry(.0024, .0003, 4, 20), m.dark); pr.rotation.x = Math.PI/2; pr.position.set(-.0122, .0081, 0); f.add(pr);
      const e = edge.clone(); e.position.y = .0074; f.add(e);
      f.scale.y = sy; f.position.z = zc; g.add(f);
    };
    face(1); face(-1);

    attach(g, 'cleat', V(0, .0087, zc));
    return g;
  }
};
