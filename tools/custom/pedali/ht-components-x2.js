/* HT Components X2: pedale ibrido flat + SPD. Telaio piatto ottagonale in alluminio con due grandi finestre
   ai lati di una dorsale centrale, profilo concavo, perni sui binari; meccanismo SPD a due piastre con molle,
   ganasce che sporgono nelle finestre, vite di tensione; mozzo tondo e filetto 9/16". Origine sulla pedivella, verso +Z. */
CUSTOM['pedali/ht-components-x2'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.45, roughness:.42});
    const D = m.dark; D.color.set(0x1e1e1e);
    const H = new THREE.MeshStandardMaterial({name:'nero_opaco', color:0x0c0c0c, metalness:.3, roughness:.7});
    // coordinate dal contorno della foto vista dall'alto (px): u orizzontale (sinistra = +X), v verticale (0 = esterno)
    const KX = .0001661, KZ = .000175, Z0 = .022;
    const X = u => (287-u)*KX, Zp = v => Z0 + (462-v)*KZ, zm = Zp(231);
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
    const cl = (a) => Math.max(0, Math.min(1, a));
    const dip = (x, z) => .002*cl(1-(x/.047)**2)*cl(1-((z-zm)/.043)**2);

    // telaio: ottagono con smussi lunghi verso l'esterno e piu' corti verso la pedivella
    const OUT = [[236,0],[338,0],[571,92],[572,372],[365,462],[210,462],[1,372],[2,92]];
    const LW = [[242,38],[242,430],[225,432],[198,422],[156,411],[126,400],[106,388],[84,365],[78,348],[78,152],[86,138],[102,118],[124,98],[152,78],[198,50],[226,40]];
    const RW = LW.map(([u,v]) => [574-u, v]).reverse();
    const plat = rounded(new THREE.Shape(), OUT, .0045);
    plat.holes.push(rounded(new THREE.Path(), LW, .004));
    plat.holes.push(rounded(new THREE.Path(), RW, .004));
    slab(plat, -.0085, .0085, .0016, B, dip);
    // canotto dell'asse sotto la dorsale, visibile nelle finestre
    const cyl = (r0, r1, z0, z1, mat, seg=28, x=0, y=0) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.set(x, y, (z0+z1)/2); g.add(c); return c; };
    cyl(.0082, .0082, Zp(455), Zp(20), B, 24, 0, -.0015);

    // perni (grani) sui binari anteriore e posteriore, sopra e sotto
    [[30,105],[30,235],[30,368],[544,105],[544,235],[544,368]].forEach(([u,v])=>[1,-1].forEach(sy=>{
      const p = new THREE.Mesh(new THREE.CylinderGeometry(.002, .002, .004, 10), D); p.position.set(X(u), sy*.0094, Zp(v)); g.add(p);
      const h = new THREE.Mesh(new THREE.CylinderGeometry(.0009, .0009, .0008, 6), H); h.position.set(X(u), sy*.0114, Zp(v)); g.add(h); }));

    // meccanismo SPD: base sulla dorsale, corpo centrale, due piastre di ritenzione con due viti ciascuna
    slab(rounded(new THREE.Shape(), [[205,150],[369,150],[369,315],[205,315]], .003), .002, .0068, .0008, D);
    slab(rounded(new THREE.Shape(), [[252,160],[322,160],[322,305],[252,305]], .003), .005, .0098, .001, D);
    slab(rounded(new THREE.Shape(), [[272,165],[302,165],[302,300],[272,300]], .001), .0098, .0102, .0002, H);
    [[108,168],[296,352]].forEach(([v0,v1])=>{
      slab(rounded(new THREE.Shape(), [[184,v0+6],[214,v0],[360,v0],[390,v0+6],[390,v1-6],[360,v1],[214,v1],[184,v1-6]], .004), .0062, .0102, .0009, D);
      const vc = (v0+v1)/2;
      [236,338].forEach(u=>{
        const hd = new THREE.Mesh(new THREE.CylinderGeometry(.0038, .0041, .0016, 20), D); hd.position.set(X(u), .0108, Zp(vc)); g.add(hd);
        const sk = new THREE.Mesh(new THREE.CylinderGeometry(.0016, .0016, .0004, 6), H); sk.position.set(X(u), .0115, Zp(vc)); g.add(sk);
      });
    });

    // molle elicoidali lungo Z ai lati del corpo (due per lato)
    const helix = (x, y, z0, z1, R, turns, r) => { const pts = [];
      for(let i=0;i<=turns*12;i++){ const a = i/12*Math.PI*2; pts.push(V(x+R*Math.cos(a), y+R*Math.sin(a), z0+(z1-z0)*i/(turns*12))); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns*10, r, 5, false), D)); };
    [[222,1],[352,-1]].forEach(([u])=>{
      helix(X(u), .0045, Zp(292), Zp(240), .0052, 4, .0011);
      helix(X(u), .0045, Zp(222), Zp(172), .0052, 4, .0011);
    });

    // ganascia fissa (+X): blocco squadrato con finestrella che sporge nella finestra
    slab(rounded(new THREE.Shape(), [[128,196],[218,192],[218,272],[128,268]], .002), -.001, .0092, .0012, D);
    slab(rounded(new THREE.Shape(), [[140,214],[158,214],[158,236],[140,236]], .0008), .0092, .0096, .0002, H);
    slab(rounded(new THREE.Shape(), [[200,185],[232,170],[232,295],[200,280]], .002), .002, .0088, .0008, D);
    // ganascia mobile (-X): becco curvo con supporto e vite di tensione inclinata
    slab(rounded(new THREE.Shape(), [[342,172],[372,182],[382,232],[372,282],[342,292],[356,232]], .002), .002, .009, .0008, D);
    slab(rounded(new THREE.Shape(), [[372,205],[412,214],[420,250],[384,256]], .002), .001, .0082, .0008, D);
    const b0 = V(X(392), .0055, Zp(225)), b1 = V(X(452), .0055, Zp(256));
    g.add(tube(b0, b1, .0034, D));
    const cap = tube(b1, b1.clone().add(b1.clone().sub(b0).normalize().multiplyScalar(.003)), .0045, D); g.add(cap);
    const hx = tube(b1.clone().add(b1.clone().sub(b0).normalize().multiplyScalar(.0028)), b1.clone().add(b1.clone().sub(b0).normalize().multiplyScalar(.0034)), .0017, H); g.add(hx);

    // mozzo tondo a gradini e filetto 9/16" verso la pedivella
    cyl(.0071, .0071, 0, .012, D);
    for(let z=.001; z<.0115; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0072, .00045, 4, 24), H); t.position.z = z; g.add(t); }
    cyl(.0086, .0086, .012, .0135, H, 28);
    cyl(.0092, .0092, .0135, Z0+.001, D, 32);
    cyl(.0094, .0094, .0165, .018, H, 32);

    attach(g, 'cleat', V(0, .0102, zm));
    return g;
  }
};
