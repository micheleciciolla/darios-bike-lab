/* Look Kéo Blade Carbon: corpo in carbonio a telaio aperto (due finestre ribassate ai lati di un ponte centrale),
   piastra d'appoggio in acciaio con tacca e due asole, due linguette in linea, gancio anteriore sfaccettato,
   mozzo dell'asse a gradini (colletto, anello da 24 mm, filetto 9/16"). Origine sulla faccia della pedivella, pedale verso +Z. */
CUSTOM['pedali/look-keo-blade-carbon'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const S = m.metal; S.color.set(0xc4c2bc); S.metalness = .75; S.roughness = .42;
    // coordinate prese dal contorno della foto vista dall'alto (px), 6,6 px/mm; asse dell'alberino a u = 226
    const K = 6600, X = u => (226-u)/K, Zp = v => (600-v)/K;
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));          // forma nel piano XY, poi ruotata su XZ

    // percorso poligonale con spigoli raccordati (r in metri)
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
    // estrusione lungo +Y da y0 a y1, smusso dentro il contorno
    function slab(shape, y0, y1, bev, mat, taper){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:2, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(taper){ const p = geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)-taper(p.getX(i))*Math.min(1,Math.max(0,(p.getY(i)-y0)/t))); geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    // il piano superiore scende di ~2,5 mm verso il retro (-X)
    const taper = x => x < -.004 ? (-.004-x)*.075 : 0;

    // contorno del corpo: anteriore (+X) alto e quasi squadrato, posteriore (-X) rastremato con smussi
    const OUT = [[3,100],[16,56],[144,16],[222,4],[252,14],[300,56],[400,80],[452,98],[484,128],[493,172],[493,224],
      [484,266],[452,298],[400,318],[300,344],[280,366],[272,386],[224,394],[150,388],[80,372],[18,348],[4,300],[0,200]];
    const outer = () => rounded(new THREE.Shape(), OUT, .0035);

    // telaio con le due finestre ribassate; il fondo delle finestre è nero tecnico
    const W1 = [[68,70],[152,64],[156,338],[74,346],[62,322],[60,94]], W2 = [[290,98],[420,108],[456,140],[458,256],[424,292],[290,302]];
    const top = outer();
    top.holes.push(rounded(new THREE.Path(), W1, .003));     // finestra anteriore
    top.holes.push(rounded(new THREE.Path(), W2, .004));     // finestra posteriore
    slab(top, -.0075, .0072, .003, B, taper);
    [[W1,.003],[W2,.004]].forEach(([w,r])=>{
      const geo = new THREE.ExtrudeGeometry(rounded(new THREE.Shape(), w, r), {depth:.0055, bevelEnabled:false, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, -.0062, 0);
      g.add(new THREE.Mesh(geo, m.dark)); });
    // gancio anteriore sfaccettato, più alto della piastra
    slab(rounded(new THREE.Shape(), [[6,110],[20,66],[52,56],[54,96],[54,330],[48,350],[20,338],[6,300]], .002), .006, .0108, .003, B, taper);
    // gradino del labbro sfaccettato verso la finestra
    slab(rounded(new THREE.Shape(), [[22,120],[44,112],[46,302],[24,294]], .002), .0098, .0118, .0012, B, taper);

    // piastra in acciaio sul ponte, con tacca sul bordo verso la finestra posteriore
    const plate = rounded(new THREE.Shape(), [[157,84],[306,80],[308,148],[284,152],[284,274],[308,278],[307,322],[158,320],[162,200]], .0025);
    slab(plate, .0066, .0094, .0006, S, taper);
    // due asole scure vicino alle estremità esterna e interna della piastra
    [[188,247,100,114],[190,250,282,296]].forEach(([u0,u1,v0,v1])=>{
      const sl = new THREE.Mesh(new THREE.BoxGeometry((u1-u0)/K, .0012, (v1-v0)/K), m.dark);
      sl.position.set(X((u0+u1)/2), .0089-taper(X((u0+u1)/2)), Zp((v0+v1)/2)); g.add(sl);
    });
    // linguette trapezoidali in linea con la piastra, separate da una scanalatura
    slab(rounded(new THREE.Shape(), [[180,22],[248,14],[274,60],[170,76]], .0015), .0064, .0092, .0006, S, taper);
    slab(rounded(new THREE.Shape(), [[176,328],[280,344],[272,384],[184,386]], .0015), .0064, .0092, .0006, S, taper);

    // nervature a V sul fondo delle finestre
    const rib = (a, b) => { const r = tube(V(X(a[0]),-.0005,Zp(a[1])), V(X(b[0]),-.0005,Zp(b[1])), .0006, m.dark); r.position.y -= taper(r.position.x); g.add(r); };
    [[305,335],[350,380],[395,425]].forEach(([u0,u1])=>{ rib([u0,120],[u1,200]); rib([u1,200],[u0,282]); });
    [[78,108],[108,138]].forEach(([u0,u1])=>{ rib([u1,88],[u0,205]); rib([u0,205],[u1,326]); });

    // asse e mozzo a gradini lungo Z: filetto, rondella, anello largo, colletto conico
    const cyl = (r0, r1, z0, z1, mat, seg=28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    cyl(.0066, .0066, 0, .0138, m.dark);
    for(let z=.0012; z<.0132; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0068, .00045, 4, 24), m.dark); t.position.z = z; g.add(t); }
    cyl(.0082, .0082, .0138, .0166, m.dark);
    cyl(.0112, .0112, .0166, .0292, m.dark, 36);
    cyl(.0102, .0086, .0292, .0335, B);
    // guscio dell'asse sotto il corpo, fino a metà pedale
    cyl(.0086, .0086, .0335, .082, B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0086, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B); end.rotation.x = Math.PI/2; end.position.z = .082; g.add(end);

    attach(g, 'cleat', V(X(232), .0094, Zp(200)));
    return g;
  }
};
