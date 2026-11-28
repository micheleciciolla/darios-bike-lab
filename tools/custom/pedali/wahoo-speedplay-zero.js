/* Wahoo Speedplay Zero: pedale a "lecca-lecca" bifacciale. Corpo da 46,5 mm con bordo arrotondato, piastra inox da 40,6 mm
   con smusso lucido, inserto a clessidra nero, vite Torx e perno; alberino inox quasi cilindrico, tromba corta e filetto 9/16".
   Origine sul foro della pedivella, filetto da z=0, corpo verso +Z. */
CUSTOM['pedali/wahoo-speedplay-zero'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const S = m.metal; S.color.set(0xc9c7c2); S.metalness = .8; S.roughness = .3;
    const T = S.clone(); T.name = 'filetto'; T.color.set(0x9c9a96); T.roughness = .5;
    const D = new THREE.MeshStandardMaterial({name:'inox_scuro', color:0x6e6d6a, metalness:.8, roughness:.4});
    const B = new THREE.MeshStandardMaterial({name:'inserto', color:0x050505, metalness:.15, roughness:.55});
    const zc = .0715;                                  // centro del corpo sull'asse
    const V2 = (a,b) => new THREE.Vector2(a,b);

    // alberino: profilo (raggio, z) girato attorno a Z
    const lathe = (pts, mat, seg=40) => {
      const geo = new THREE.LatheGeometry(pts.map(([r,z])=>V2(r,z)), seg); geo.rotateX(Math.PI/2);
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    };
    // filetto 9/16" lungo 13 mm con gola di scarico
    const zt = .013;
    lathe([[0,0],[.0066,0],[.00715,.0006],[.00715,zt-.0003],[.0067,zt],[.0067,zt+.0006]], T);
    for(let z=.0013; z<zt-.0003; z+=.00127){ const t = new THREE.Mesh(new THREE.TorusGeometry(.00712, .00042, 4, 28), T); t.position.z = z; g.add(t); }
    // spigolo da 18,8 mm, tromba concava di 5 mm, poi fusto quasi cilindrico da 14,6 a 11,7 mm fino al colletto
    const zf = zt + .0012, zk = zf + .0050, zn = .0465, zb = zc - .02325 + .0030;
    const rs = z => .00585 + .00145 * Math.pow(Math.max(0, (zn - z) / (zn - zk)), 2);
    const prof = [[.0067,zt+.0006],[.0094,zt+.0008],[.0094,zf]];
    for(let i=1;i<=8;i++){ const t = i/8; prof.push([rs(zk) + (.0094 - rs(zk))*(1-t)*(1-t), zf + t*(zk-zf)]); }
    for(let i=1;i<=10;i++){ const z = zk + (zn-zk)*i/10; prof.push([rs(z), z]); }
    // colletto pieno da 12,6 mm che entra nella sede del guscio
    prof.push([.0063,zn+.0004],[.0063,zb],[.0050,zb+.0012],[0,zb+.0012]);
    lathe(prof, S, 48);
    // spigolo di lavorazione lungo il fusto, sopra e sotto
    const ridge = sy => { const pts = []; for(let i=0;i<=12;i++){ const z = zk + .001 + (zn-zk-.0015)*i/12; pts.push(V(0, sy*(rs(z)+.00002), z)); }
      g.add(curve(pts, .00012, D)); };
    ridge(1); ridge(-1);

    // guscio esterno (COLOR): asse Y = normale alle facce; anello da 2,95 mm con fianco a mezza ellisse (3 x 4,9 mm)
    const R = .02325, Rp = .0203, h = .0049, rc = R - Rp;
    const ring = [V2(Rp-.0015,-h+.0004), V2(Rp-.0015,h-.0004), V2(Rp,h)];
    for(let i=0;i<=14;i++){ const a = Math.PI/2 - i/14*Math.PI; ring.push(V2(R-rc + rc*Math.cos(a), h*Math.sin(a))); }
    ring.push(V2(Rp,-h), V2(Rp-.0015,-h+.0004));
    const rm = new THREE.Mesh(new THREE.LatheGeometry(ring.reverse(), 72), C); rm.position.z = zc; g.add(rm);
    [-1,1].forEach(sy => { const sl = new THREE.Mesh(new THREE.TorusGeometry(Rp, .0002, 4, 72), m.dark);
      sl.rotation.x = Math.PI/2; sl.position.set(0, sy*h, zc); g.add(sl); });   // fuga scura tra piastra e guscio
    // tacche del guscio ai lati del colletto
    [-1,1].forEach(sx => { const n = new THREE.Mesh(new THREE.BoxGeometry(.0018, .0062, .0026), m.dark);
      n.position.set(sx*.0071, 0, zc-R+.0011); g.add(n); });

    // piastra inox: leggera cupola fino a 16,5 mm di raggio, smusso lucido fino al bordo da 40,6 mm
    const yT = .0061;
    const plate = [V2(0,yT+.0003),V2(.008,yT+.0002),V2(.0160,yT),V2(.0166,yT-.0001),V2(.0198,h+.0002),V2(Rp,h-.0001),V2(Rp,-h+.0001),
      V2(.0198,-h-.0002),V2(.0166,-yT+.0001),V2(.0160,-yT),V2(.008,-yT-.0002),V2(0,-yT-.0003)];
    const pm = new THREE.Mesh(new THREE.LatheGeometry(plate.reverse(), 72), S); pm.position.set(0, 0, zc); g.add(pm);
    const edge = new THREE.Mesh(new THREE.TorusGeometry(.0163, .0003, 4, 64), S); edge.rotation.x = Math.PI/2;

    // inserto a clessidra: 24 mm lungo X, 30,5 mm lungo Z; incavi ad arco attorno a vite e perno, vita da 13,6 mm
    const W = .0120, L = .01525, cxn = .0130, Rn = cxn - .0068;
    const vn = Math.sqrt(Rn*Rn - (cxn-W)*(cxn-W));
    const right = [];                                  // lato +X da sopra a sotto, in (x, v) con v lungo Z
    right.push([0,L+.0004],[W-.0050,L],[W-.0016,L-.0016],[W,L-.0048],[W-.0002,vn+.0024],[W-.0012,vn+.0006]);
    for(let i=1;i<16;i++){ const v = vn - 2*vn*i/16; right.push([cxn - Math.sqrt(Rn*Rn - v*v), v]); }
    right.push([W-.0012,-vn-.0006],[W-.0002,-vn-.0024],[W,-L+.0048],[W-.0016,-L+.0016],[W-.0050,-L],[0,-L-.0004]);
    let poly = right.concat(right.slice(1,-1).reverse().map(([x,v])=>[-x,v]));
    const q = []; poly.forEach((p,i)=>{ const n = poly[(i+1)%poly.length];
      q.push([.75*p[0]+.25*n[0], .75*p[1]+.25*n[1]], [.25*p[0]+.75*n[0], .25*p[1]+.75*n[1]]); }); poly = q;
    const hg = new THREE.Shape(poly.map(([x,v])=>V2(x,-v)));   // dopo rotateX(-90°) la y della forma diventa -z

    const face = sy => {
      const f = new THREE.Group();
      const ig = new THREE.ExtrudeGeometry(hg, {depth:.0008, bevelEnabled:true, bevelThickness:.0003, bevelSize:.0004, bevelSegments:2, curveSegments:4});
      ig.rotateX(-Math.PI/2); ig.translate(0, yT-.0004, 0); f.add(new THREE.Mesh(ig, B));
      // cornice leggermente ribassata attorno all'inserto
      const fr = new THREE.ExtrudeGeometry(hg, {depth:.0001, bevelEnabled:true, bevelThickness:.0001, bevelSize:.0009, bevelSegments:1, curveSegments:4});
      fr.rotateX(-Math.PI/2); fr.translate(0, yT, 0); f.add(new THREE.Mesh(fr, D));
      // vite Torx con testa da 8,6 mm e impronta a stella
      const sx = .0127;
      const head = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0044, .0010, 32), S); head.position.set(sx, yT+.0005, 0); f.add(head);
      const hr = new THREE.Mesh(new THREE.TorusGeometry(.0044, .00025, 4, 32), D); hr.rotation.x = Math.PI/2; hr.position.set(sx, yT+.0002, 0); f.add(hr);
      const st = new THREE.Shape(); for(let i=0;i<12;i++){ const r = i%2 ? .0010 : .0017, t = i*Math.PI/6; i ? st.lineTo(r*Math.cos(t), r*Math.sin(t)) : st.moveTo(r, 0); }
      const sg = new THREE.ExtrudeGeometry(st, {depth:.0003, bevelEnabled:false}); sg.rotateX(-Math.PI/2); sg.translate(sx, yT+.00085, 0);
      f.add(new THREE.Mesh(sg, m.dark));
      // perno da 4 mm con anello
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(.0017, .0019, .0008, 20), S); pin.position.set(-.0122, yT+.0004, 0); f.add(pin);
      const pr = new THREE.Mesh(new THREE.TorusGeometry(.0021, .0003, 4, 20), m.dark); pr.rotation.x = Math.PI/2; pr.position.set(-.0122, yT+.0002, 0); f.add(pr);
      const e = edge.clone(); e.position.y = yT-.0001; f.add(e);
      f.scale.y = sy; f.position.set(0, 0, zc); g.add(f);
    };
    face(1); face(-1);

    attach(g, 'cleat', V(0, yT+.0006, zc));
    return g;
  }
};
