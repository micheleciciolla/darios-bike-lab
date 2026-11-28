/* HT Components X2: pedale ibrido flat + SPD. Telaio piatto ottagonale in alluminio con due grandi finestre
   ai lati di una dorsale centrale, profilo concavo, perni sui binari; meccanismo SPD a due piastre con molle,
   ganasce che sporgono nelle finestre, vite di tensione; mozzo tondo e filetto 9/16". Origine sulla pedivella, verso +Z. */
CUSTOM['pedali/ht-components-x2'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.45, roughness:.42});
    const D = m.dark; D.color.set(0x1e1e1e);
    const H = new THREE.MeshStandardMaterial({name:'nero_opaco', color:0x0c0c0c, metalness:.3, roughness:.7});
    // coordinate dal contorno della foto vista dall'alto (px): u orizzontale (sinistra = +X), v verticale (0 = esterno)
    const K = .0001675, Z0 = .022;   // scala unica: rapporto larghezza/lunghezza come la foto (~1,24)
    const X = u => (287-u)*K, Zp = v => Z0 + (462-v)*K, zm = Zp(231);
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));

    // poligono con spigoli raccordati (r in metri)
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
    // estrusione lungo Y da y0 a y1 con smusso; dip(x,z) assottiglia la piastra verso il centro
    function slab(shape, y0, y1, bev, mat, dip){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:1, curveSegments:3});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(dip){ const p = geo.attributes.position, yc = (y0+y1)/2;
        for(let i=0;i<p.count;i++){ const y = p.getY(i), d = dip(p.getX(i), p.getZ(i)); p.setY(i, y - Math.sign(y-yc)*d*Math.min(1, Math.abs(y-yc)/(t/2))); }
        geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    // striscia larga w (px) lungo una spezzata, per nervature e gradini
    function strip(pts, w, y0, y1, mat, bev=.0003){
      const L = [], R = [];
      pts.forEach((p,i)=>{ const a = pts[Math.max(0,i-1)], b = pts[Math.min(pts.length-1,i+1)];
        const dx = b[0]-a[0], dy = b[1]-a[1], l = Math.hypot(dx,dy), nx = -dy/l*w/2, ny = dx/l*w/2;
        L.push([p[0]+nx, p[1]+ny]); R.push([p[0]-nx, p[1]-ny]); });
      return slab(rounded(new THREE.Shape(), L.concat(R.reverse()), .0004), y0, y1, bev, mat);
    }
    const cl = (a) => Math.max(0, Math.min(1, a));
    // 17 mm sui binari, ~14 mm al centro (concavo)
    const TH = .0085, dip = (x, z) => .0015*cl(1-(x/.045)**2)*cl(1-((z-zm)/.040)**2);

    // telaio: contorno dalla foto; binari dritti lunghi, smussi verso l'esterno e verso la pedivella
    const OUT = [[235,0],[339,0],[506,60],[565,82],[573,94],[573,374],[566,386],[380,466],[192,466],[8,386],[0,374],[0,94],[8,82],[66,60]];
    // finestra sinistra (+X): dorsale larga ~14 mm che si allarga verso l'esterno, ponte spesso verso il mozzo
    const LW = [[220,37],[236,44],[242,58],[245,100],[245,330],[243,372],[240,394],[234,414],[222,419],[200,414],[158,405],[112,393],[100,381],[96,366],[84,354],[77,342],
                [77,156],[81,140],[96,126],[104,110],[116,99],[130,90],[149,78],[174,63],[201,48]];
    const RW = LW.map(([u,v]) => [574-u, v]).reverse();
    const plat = rounded(new THREE.Shape(), OUT, .003);
    plat.holes.push(rounded(new THREE.Path(), LW, .0035));
    plat.holes.push(rounded(new THREE.Path(), RW, .0035));
    slab(plat, -TH, TH, .0024, B, dip);   // bordi smussati ~2,4 mm

    // binario +X: unica fascia piana leggermente rialzata (sopra e sotto)
    [1,-1].forEach(sy=>{
      const sh = rounded(new THREE.Shape(), [[14,102],[60,106],[60,364],[14,368]], .0015);
      slab(sh, sy>0 ? TH-.0004 : -TH-.0004, sy>0 ? TH+.0004 : -TH+.0004, .0003, B);
    });
    // binario -X: doppia nervatura che segue anche lo smusso esterno, e gradino lungo il bordo esterno
    [1,-1].forEach(sy=>{
      const y0 = sy>0 ? TH-.0003 : -TH-.0008, y1 = sy>0 ? TH+.0008 : -TH+.0003;
      strip([[512,372],[512,108],[500,84],[440,58]], 6, y0, y1, B);
      strip([[538,366],[538,106],[526,82],[456,54]], 6, y0, y1, B);
      strip([[110,66],[236,19],[338,19],[464,66]], 5, sy>0 ? TH-.0006 : -TH-.0002, sy>0 ? TH+.0002 : -TH+.0006, B);
    });
    // canotto dell'asse dentro la dorsale
    const cyl = (r0, r1, z0, z1, mat, seg=28, x=0, y=0) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.set(x, y, (z0+z1)/2); g.add(c); return c; };
    cyl(.0058, .0058, Zp(455), Zp(20), B, 24, 0, 0);

    // perni (grani) sui binari: due sul binario +X, tre sul binario -X, sopra e sotto
    [[70,107],[70,378],[548,97],[548,232],[548,364]].forEach(([u,v])=>[1,-1].forEach(sy=>{
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.0019, .0019, .003, 12), D); p.position.set(X(u), sy*(TH+.0005), Zp(v)); g.add(p);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0009, .0004, 6), H); h.position.set(X(u), sy*(TH+.0019), Zp(v)); g.add(h); }));

    // meccanismo SPD: base sulla dorsale, corpo centrale, due piastre di ritenzione squadrate con due viti torx ciascuna
    slab(rounded(new THREE.Shape(), [[244,150],[330,150],[330,315],[244,315]], .003), .002, .0068, .0008, D);
    slab(rounded(new THREE.Shape(), [[252,165],[322,165],[322,300],[252,300]], .003), .005, .0098, .001, D);
    slab(rounded(new THREE.Shape(), [[272,172],[302,172],[302,292],[272,292]], .001), .0098, .0102, .0002, H);
    // piastra: orecchie quadre sulle viti, collo piu' stretto verso il centro
    const plate = (v0, dir) => { const e = v0 + dir*46, n = v0 + dir*64;
      const pts = [[184,v0+dir*5],[189,v0],[385,v0],[390,v0+dir*5],[390,e],[364,e],[356,n],[218,n],[210,e],[184,e]];
      return dir > 0 ? pts : pts.reverse(); };
    [[104,1,128],[364,-1,338]].forEach(([v0,dir,vb])=>{
      slab(rounded(new THREE.Shape(), plate(v0,dir), .0012), .0062, .0102, .0007, D);
      [235,339].forEach(u=>{
        const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0036, .0038, .0012, 20), D); hd.position.set(X(u), .0108, Zp(vb)); g.add(hd);
        const sk = new THREE.Mesh(new THREE.CylinderGeometry(.0015, .0015, .0004, 6), H); sk.position.set(X(u), .0113, Zp(vb)); g.add(sk);
      });
    });

    // molle elicoidali lungo Z ai lati del corpo (due per lato)
    const helix = (x, y, z0, z1, R, turns, r) => { const pts = [];
      for(let i=0;i<=turns*12;i++){ const a = i/12*Math.PI*2; pts.push(V(x+R*Math.cos(a), y+R*Math.sin(a), z0+(z1-z0)*i/(turns*12))); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns*10, r, 5, false), D)); };
    [224,368].forEach(u=>{
      helix(X(u), .0048, Zp(306), Zp(246), .0047, 4, .0011);
      helix(X(u), .0048, Zp(212), Zp(152), .0047, 4, .0011);
    });

    // ganascia fissa (+X) con alloggio della tensione: blocco alto ~20 mm che sporge nella finestra, faccia con feritoie
    slab(rounded(new THREE.Shape(), [[120,190],[180,186],[180,280],[120,276]], .0018), -.001, .0094, .0011, D);
    slab(rounded(new THREE.Shape(), [[114,200],[122,200],[122,266],[114,266]], .0006), .0005, .0086, .0003, D);
    [[206],[220],[234],[248]].forEach(([v])=>slab(rounded(new THREE.Shape(), [[128,v],[152,v],[152,v+4],[128,v+4]], .0003), .0093, .0097, .0001, H));
    slab(rounded(new THREE.Shape(), [[156,212],[170,212],[170,252],[156,252]], .0006), .0093, .0097, .0001, H);
    slab(rounded(new THREE.Shape(), [[186,148],[214,146],[208,226],[214,306],[186,308],[172,280],[168,228],[172,176]], .003), .0015, .0094, .0009, D);
    // ganascia mobile (-X): becco curvo con supporto e vite di tensione inclinata
    slab(rounded(new THREE.Shape(), [[342,172],[372,182],[382,232],[372,282],[342,292],[356,232]], .002), .002, .009, .0008, D);
    slab(rounded(new THREE.Shape(), [[372,202],[414,200],[414,258],[372,256]], .002), .001, .0084, .0008, D);
    const by = .0058, bz = Zp(228);
    g.add(tube(V(X(380), by, bz), V(X(424), by, bz), .0034, D));
    g.add(tube(V(X(422), by, bz), V(X(450), by, bz), .0052, D));
    g.add(tube(V(X(449), by, bz), V(X(451.5), by, bz), .0022, H));
    // barra a molla in filo d'acciaio che scavalca le molle di destra
    g.add(curve([[346,160],[358,182],[372,212],[374,240],[362,270],[344,300]].map(([u,v])=>V(X(u), .0098, Zp(v))), .0009, D));
    [[346,160],[344,300]].forEach(([u,v])=>{ const k = new THREE.Mesh(new THREE.SphereGeometry(.0011, 8, 6), D); k.position.set(X(u), .0098, Zp(v)); g.add(k); });

    // filetto 9/16", rondella, mozzo a gradini piu' largo con anello di spallamento verso il corpo
    cyl(.0071, .0071, 0, .0105, D);
    for(let z=.001; z<.0100; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0072, .00045, 4, 24), H); t.position.z = z; g.add(t); }
    cyl(.0083, .0083, .0102, .0118, H, 28);
    cyl(.0076, .0076, .0118, .0185, D, 32);
    cyl(.0086, .0086, .0185, .0200, D, 32);
    cyl(.0092, .0100, .0200, Z0+.002, D, 32);
    attach(g, 'cleat', V(0, .0102, zm));
    return g;
  }
};
