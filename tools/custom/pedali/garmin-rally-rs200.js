/* Garmin Rally RS200: corpo stile Kéo con naso ad arco aperto (finestra passante), binari rialzati ai lati della finestra,
   piastra d'appoggio in acciaio a gradini con tre viti, due gambe posteriori, blocchetti della molla e ganascia posteriore
   più bassa con vite di tensione; asse a gradini (flangia, collo, esagono, filetto 9/16"). Origine sulla pedivella, pedale verso +Z. */
CUSTOM['pedali/garmin-rally-rs200'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const S = m.metal; S.color.set(0xb9b8b4); S.metalness = .8; S.roughness = .38;
    // coordinate prese dalla foto vista dall'alto (px), 3,73 px/mm; asse dell'alberino a v = 266, mezzeria del corpo a u = 458
    const K = 3730, X = v => (266-v)/K, Zd = du => (262+du)/K;
    const P2 = ([du,v]) => new THREE.Vector2(X(v), -Zd(du));
    // metà destra (du >= 0, dal centro anteriore al centro posteriore) specchiata in un contorno chiuso
    const mirror = half => half.concat(half.slice().reverse().filter(p=>p[0]!==0).map(([du,v])=>[-du,v]));
    const mirror2 = half => half.map(([du,v])=>[-du,v]).reverse();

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
    // estrusione lungo +Y da y0 a y1 con smusso dentro il contorno; taper(x) abbassa il piano superiore
    function slab(shape, y0, y1, bev, mat, taper){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:bev>.0023?2:1, curveSegments:3});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(taper){ const p = geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)-taper(p.getX(i))*Math.min(1,Math.max(0,(p.getY(i)-y0)/t))); geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    const shape = (pts, r, holes=[]) => { const sh = rounded(new THREE.Shape(), pts, r); holes.forEach(([h,hr])=>sh.holes.push(rounded(new THREE.Path(), h, hr))); return sh; };

    // contorno: naso stretto ad arco, massimo (~74 mm) sulla piastra, poi due gambe posteriori
    const OUT = mirror([[0,64],[34,68],[55,80],[67,90],[75,100],[85,120],[95,140],[105,160],[114,180],[122,200],[130,220],[135,240],
      [137,265],[137,295],[134,318],[128,330],[121,340],[117,360],[114,380],[108,392],[95,392],[91,380],[90,345],[88,312],[0,312]]);
    // finestra passante del naso: ~35 mm in X, da ~25 mm in punta a ~40 mm verso la piastra
    const winHalf = [[0,94],[14,95],[26,99],[40,106],[52,114],[58,122],[63,135],[66,155],[70,180],[73,200],[74,215]];
    const WIN  = mirror(winHalf.concat([[72,225],[62,228],[0,228]]));
    const WIN2 = mirror(winHalf.concat([[74,232],[71,242],[62,246],[0,246]]));

    // corpo di base con la finestra
    slab(shape(OUT, .004, [[WIN,.004]]), -.008, .0065, .0022, B);
    // arco del naso rialzato: binari ai lati della finestra e punta smussata, fino ai bracci della piastra
    const ARCH = mirror([[0,64],[34,68],[55,80],[67,90],[75,100],[85,120],[95,140],[105,160],[114,180],[122,200],[127,213],[100,214],[93,218],[93,250],[0,250]]);
    slab(shape(ARCH, .003, [[WIN2,.004]]), .003, .0105, .0024, B);
    // parete interna della finestra, scura, fra il fondo del binario e la piastra
    slab(shape(mirror([[0,226],[72,226],[74,232],[71,242],[62,246],[0,246]]), .002), .002, .0068, .0006, m.dark);

    // piastra in acciaio a tutta larghezza, bracci che salgono ai lati della finestra, bordo posteriore a gradini
    const PLATE = mirror([[0,250],[94,250],[96,216],[102,211],[118,211],[128,215],[133,228],[135,260],[134,292],[128,300],[100,300],
      [96,288],[42,288],[40,302],[0,302]]);
    slab(shape(PLATE, .0025), .0062, .0092, .0005, S);
    // tre viti a croce
    [[-114,240],[114,240],[0,290]].forEach(([du,v])=>{
      const sc = new THREE.Mesh(new THREE.CylinderGeometry(.0021, .0023, .0008, 16), S); sc.position.set(X(v), .0094, Zd(du)); g.add(sc);
      [0, Math.PI/2].forEach(a=>{ const c = new THREE.Mesh(new THREE.BoxGeometry(.0026, .0004, .0005), m.dark); c.position.set(X(v), .0098, Zd(du)); c.rotation.y = a; g.add(c); });
    });
    // battuta scura sotto il bordo posteriore della piastra
    slab(shape(mirror([[0,296],[132,296],[128,306],[100,306],[96,296],[44,296],[42,310],[0,310]]), .0015), .002, .0058, .0008, m.dark);

    // blocchetti della molla sotto la piastra, separati dalle gambe e fra loro da fessure aperte
    const BLK = [[44,308],[86,308],[84,338],[68,352],[58,352],[46,340]];
    [BLK, mirror2(BLK)].forEach(p=>slab(shape(p, .0015), -.0065, .0045, .0012, m.dark));

    // ganascia posteriore più bassa: sommità che scende verso il retro, spigoli smussati
    const bailTaper = x => x < X(372) ? (X(372)-x)*.09 : 0;
    const BAIL = mirror([[0,356],[83,356],[86,362],[86,386],[106,392],[110,410],[107,428],[97,438],[70,444],[40,447],[0,447]]);
    slab(shape(BAIL, .004), -.0095, .0012, .0028, B, bailTaper);
    // due cuscinetti rialzati sul retro della ganascia
    const PAD = [[28,394],[72,394],[80,410],[76,432],[34,434],[24,414]];
    [PAD, mirror2(PAD)].forEach(p=>slab(shape(p, .002), -.001, .0026, .0012, B, bailTaper));
    // vite di tensione al centro, con sede scura e segni +/-
    const bx = X(415), by = .0016 - bailTaper(bx);
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0048, .003, 24), m.dark); boss.position.set(bx, by-.0006, Zd(0)); g.add(boss);
    const head = new THREE.Mesh(new THREE.CylinderGeometry(.0028, .0028, .0012, 6), m.grey); head.position.set(bx, by+.0008, Zd(0)); g.add(head);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(.0013, .0013, .0006, 6), m.dark); sock.position.set(bx, by+.0013, Zd(0)); g.add(sock);
    [-1,1].forEach(sd=>{ const mk = new THREE.Mesh(new THREE.BoxGeometry(.0006, .0004, .0024), m.grey); mk.position.set(bx+.0012, by+.0002, Zd(sd*.0068*K)); g.add(mk); });

    // asse a gradini lungo Z: filetto 9/16" (in parte nella pedivella), esagono, collo sottile, flangia sul corpo
    const cyl = (r0, r1, z0, z1, mat, seg=28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const zU = u => (u-196)/K;
    cyl(.0068, .0068, zU(172), zU(236), S);
    for(let z=zU(174); z<zU(234); z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.007, .00045, 4, 24), S); t.position.z = z; g.add(t); }
    const hex = cyl(.0102, .0102, zU(236), zU(247), S, 6); hex.rotation.y = Math.PI/6;
    cyl(.0102, .0092, zU(247), zU(250), S);
    cyl(.0068, .0068, zU(250), zU(280), S);
    cyl(.0082, .0115, zU(280), zU(286), S);
    cyl(.0115, .0115, zU(286), zU(300), S, 36);
    cyl(.0115, .0108, zU(300), zU(324), m.dark, 36);
    // guscio dell'asse sotto il corpo (contiene il misuratore), fino quasi al bordo esterno
    cyl(.0088, .0088, zU(324), zU(560), B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0088, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B); end.rotation.x = Math.PI/2; end.position.z = zU(560); g.add(end);

    // niente coordinate UV (nessuna texture): file più leggero
    g.traverse(o=>{ if(o.isMesh) o.geometry.deleteAttribute("uv"); });
    attach(g, 'cleat', V(X(270), .0094, Zd(0)));
    return g;
  }
};
