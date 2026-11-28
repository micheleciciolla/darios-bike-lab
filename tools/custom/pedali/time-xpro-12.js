/* Time Xpro 12: muso stretto con ganascia anteriore rialzata e incavo centrale, finestra con traversini e foro quadro,
   lama in carbonio larga con ali inclinate all'indietro e placchette d'acciaio, alloggiamento posteriore stretto e
   arrotondato con tappo, mozzo dell'asse a gradini (collo, cono, anello flangiato, rondella, filetto 9/16").
   Origine sulla faccia della pedivella, pedale verso +Z. */
CUSTOM['pedali/time-xpro-12'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.55});
    const S = m.metal; S.color.set(0x77756f); S.metalness = .8; S.roughness = .35;   // alberino in titanio
    const P = m.rotor; P.color.set(0xeeede8); P.metalness = .35; P.roughness = .6; P.side = THREE.FrontSide;   // placchette d'acciaio
    // coordinate prese dalla foto vista dall'alto (px), 11,5 px/mm; asse dell'alberino a u = 560, pedivella a v = 955
    const K = 11500, X = u => (560-u)/K, Zp = v => (955-v)/K, ZC = Zp(308);
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));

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
    // estrusione lungo +Y da y0 a y1; dip(x,z) abbassa la faccia superiore (concavità)
    function slab(shape, y0, y1, bev, mat, dip){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:2, curveSegments:3});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(dip){ const p = geo.attributes.position; for(let i=0;i<p.count;i++){ const f = Math.min(1,Math.max(0,(p.getY(i)-y0)/t));
        p.setY(i, p.getY(i)-dip(p.getX(i),p.getZ(i))*f); } geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    const box = (u0,u1,v0,v1,y0,y1,mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry((u1-u0)/K, y1-y0, (v1-v0)/K), mat);
      b.position.set(X((u0+u1)/2), (y0+y1)/2, Zp((v0+v1)/2)); g.add(b); return b; };

    // lama leggermente concava al centro, in senso trasversale
    const bladeDip = (x,z) => { const w = (z-ZC)/.026; return x > X(720) ? .0009*Math.max(0,1-w*w) : 0; };

    // lama centrale: la parte più larga, ali verso l'esterno che rientrano verso il retro; tacca anteriore per la finestra
    const BLADE = [[334,98],[356,30],[410,8],[560,0],[628,42],[700,148],[738,170],[738,446],[700,466],[640,562],[592,614],
      [410,616],[356,592],[334,520],[332,412],[430,412],[430,206],[332,206]];
    slab(rounded(new THREE.Shape(), BLADE, .004), -.0042, .0086, .0025, B, bladeDip);
    // spalla della lama dietro alle ali, scende verso l'alloggiamento
    slab(rounded(new THREE.Shape(), [[600,120],[730,150],[730,466],[600,500]], .004), -.0062, .0078, .003, B);

    // placchette d'acciaio sulle ali, con triangolo scuro anteriore
    const PAD = [[362,98],[398,52],[440,36],[560,30],[626,70],[688,162],[660,166],[588,108],[440,102]];
    const mir = p => p.map(([u,v]) => [u, 616-v]).reverse();
    [PAD, mir(PAD)].forEach(pp => slab(rounded(new THREE.Shape(), pp, .0025), .0074, .0095, .0006, P, bladeDip));
    [[[372,96],[420,58],[422,96]], mir([[372,96],[420,58],[422,96]])].forEach(tr =>
      slab(rounded(new THREE.Shape(), tr, .0008), .0090, .0098, .0002, m.dark, bladeDip));

    // finestra di ritenuta: fondo scuro con foro quadro passante, due traversini e piastrina centrale
    const win = new THREE.Shape(); rounded(win, [[296,208],[432,208],[432,410],[296,410]], .0015);
    win.holes.push(rounded(new THREE.Path(), [[312,284],[372,284],[372,336],[312,336]], .0008));
    slab(win, -.0040, .0010, .0006, m.dark);
    box(296,432,214,250,.001,.0058,m.dark); box(296,432,368,404,.001,.0058,m.dark);
    box(380,432,252,366,.001,.0040,m.grey);
    // gola scura tra muso e lama ai due lati della finestra
    box(296,336,140,210,-.003,.0045,m.dark); box(296,336,408,486,-.003,.0045,m.dark);

    // muso anteriore: base sottile davanti, più alta verso la lama
    slab(rounded(new THREE.Shape(), [[4,196],[214,192],[222,138],[302,134],[304,490],[222,486],[214,456],[4,454]], .003), -.0025, .0072, .002, B);
    // ganascia rialzata a U con incavo rettangolare centrale
    const jaw = new THREE.Shape(); rounded(jaw, [[4,198],[214,194],[214,456],[4,452]], .0025);
    jaw.holes.push(rounded(new THREE.Path(), [[18,262],[188,262],[188,362],[18,362]], .0015));
    slab(jaw, .0060, .0114, .0022, B);
    // labbro anteriore sporgente sotto la ganascia
    slab(rounded(new THREE.Shape(), [[-6,206],[30,204],[30,446],[-6,444]], .002), .0074, .0108, .0012, B);
    // blocchetto metallico nell'incavo
    box(84,186,266,358,.002,.0068,m.grey);
    // rialzo posteriore del muso, appena più basso della lama
    slab(rounded(new THREE.Shape(), [[216,140],[300,136],[300,488],[216,484]], .002), .0060, .0090, .0012, B);

    // alloggiamento posteriore stretto e arrotondato, più spesso della lama
    slab(rounded(new THREE.Shape(), [[720,150],[890,152],[890,470],[720,468]], .003), -.0080, .0080, .0045, B);
    // tappo d'estremità con bordo curvo, separato da una sottile gola
    box(886,898,160,462,-.0068,.0068,m.dark);
    slab(rounded(new THREE.Shape(), [[896,154],[1010,156],[1056,186],[1076,250],[1076,400],[1056,438],[1010,468],[896,470]], .006),
      -.0078, .0078, .0045, B);
    slab(rounded(new THREE.Shape(), [[1018,198],[1060,230],[1062,420],[1018,436]], .002), .0050, .0084, .0012, m.dark);
    // listello rialzato al centro dell'alloggiamento (senza scritte)
    slab(rounded(new THREE.Shape(), [[684,274],[948,274],[972,308],[948,344],[684,344]], .0028), .0060, .0090, .0010, m.dark);

    // mozzo dell'asse lungo Z: filetto, rondella, anello flangiato, cono, collo che entra nel corpo
    const cyl = (r0, r1, z0, z1, mat, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    const zT = Zp(832), zW = Zp(788), zF = Zp(690), zB = Zp(650), zN = Zp(612);
    cyl(.0071, .0071, 0, zT, S);
    for(let z=.0010; z<zT-.0006; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0072, .00045, 4, 24), S); t.position.z = z; g.add(t); }
    cyl(.0078, .0078, zT, zW, S);
    cyl(.0112, .0117, zW, zW+.0012, B, 40);
    cyl(.0117, .0117, zW+.0012, zF-.0010, B, 40);
    cyl(.0117, .0108, zF-.0010, zF, B, 40);
    cyl(.0104, .0088, zF, zB, B);
    cyl(.0076, .0080, zB, zN+.0008, B);
    // guscio dell'asse sotto la lama fino al lato esterno
    cyl(.0080, .0080, zN, Zp(150), B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0080, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B);
    end.rotation.x = Math.PI/2; end.position.z = Zp(150); g.add(end);

    attach(g, 'cleat', V(X(520), .0092, ZC));
    return g;
  }
};
