/* Shimano Dura-Ace PD-R9100: corpo in carbonio con grande finestra a D aperta davanti e finestra dietro il ponte,
   due asole oblique sui fianchi, tre appoggi grigi per la tacchetta, piastra di aggancio posteriore a D rialzata,
   mozzo nero a cono, controdado e filetto 9/16". Origine sulla punta del filetto, pedale destro verso +Z. */
CUSTOM['pedali/shimano-dura-ace-pd-r9100'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const D = m.dark; D.color.set(0x0e0e0e); D.metalness = .25; D.roughness = .4;
    const GR = m.grey; GR.color.set(0x57534c); GR.metalness = .05; GR.roughness = .7;
    const S = m.metal; S.color.set(0xe0e0de); S.metalness = .55; S.roughness = .3;
    // coordinate dalla foto originale (877x960 px, 10 px/mm). La foto mostra il pedale sinistro:
    // per il destro si specchia in X, così il naso tondo va avanti (+X) e la piastra d'aggancio dietro (-X).
    const K = 10000, X = u => (u-418)/K, Z = v => (960-v)/K;
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Z(v));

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
    // il piano superiore scende verso il naso (+X): 13 mm sui fianchi, circa 9,5 mm in punta
    const drop = x => x > .008 ? (x-.008)*.09 : 0;
    // estrusione lungo +Y da y0 a y1 con smusso a una faccetta; con taper il piano superiore segue drop()
    function slab(shape, y0, y1, bev, mat, taper, segs=1){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:segs, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(taper){ const p = geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)-drop(p.getX(i))*Math.min(1,Math.max(0,(p.getY(i)-y0)/t))); geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    // copia piatta che segue il piano inclinato del corpo
    function onTop(shape, h0, h1, bev, mat){
      const me = slab(shape, h0, h1, bev, mat, false), p = me.geometry.attributes.position;
      for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)-drop(p.getX(i))); me.geometry.computeVertexNormals(); return me;
    }
    const YB = -.004, YT = .009;                                       // fondo e piano del corpo sui fianchi

    // contorno: retro sotto la piastra, fianchi quasi pieni fino al naso largo e tondo
    const OUT = [[110,70],[250,48],[293,14],[313,6],[412,0],[466,7],[545,31],[697,102],[818,170],[868,212],[877,286],[877,376],
      [866,458],[817,496],[681,570],[525,641],[341,641],[323,637],[306,597],[291,590],[110,590]];
    const WIN = [[503,153],[562,157],[744,195],[776,219],[791,245],[801,281],[805,352],[791,421],[769,453],[737,473],[553,508],[502,509]];
    const REAR = [[150,215],[240,209],[254,230],[326,263],[336,280],[334,391],[253,433],[240,453],[150,450]];
    const SL1 = [[533,57],[662,113],[683,143],[570,113]], SL2 = [[533,599],[570,543],[683,513],[662,543]];
    const body = rounded(new THREE.Shape(), OUT, .004);
    body.holes.push(rounded(new THREE.Path(), WIN, .006));
    body.holes.push(rounded(new THREE.Path(), REAR, .003));
    [SL1, SL2].forEach(sl => body.holes.push(rounded(new THREE.Path(), sl, .0012)));
    slab(body, YB, YT, .0022, B, true);
    // fondo nero delle asole, ribassato
    [SL1, SL2].forEach(sl => slab(rounded(new THREE.Shape(), sl, .0012), YB+.001, YT-.006, 0, D, true));

    // appoggi grigi della tacchetta, 1,5 mm sopra il piano
    const PADS = [
      [[335,55],[343,69],[391,69],[416,81],[463,153],[489,128],[537,122],[544,114],[505,45],[466,22],[377,20],[360,28]],
      [[543,554],[540,541],[488,530],[468,505],[415,576],[394,586],[342,586],[333,603],[370,637],[467,637],[492,625],[513,604]],
      [[354,250],[447,258],[455,354],[445,403],[353,409]]];
    PADS.forEach(p => onTop(rounded(new THREE.Shape(), p, .0025), YT-.001, YT+.0015, .0007, GR));

    // piastra d'aggancio posteriore: ala a D bassa sul retro e piatto rialzato sopra il ponte
    const BIND = [[70,72],[115,72],[215,98],[222,122],[222,538],[215,562],[110,592],[70,588],[53,571],[52,500],[24,451],[8,403],[0,305],[16,228],[54,155],[55,88]];
    slab(rounded(new THREE.Shape(), BIND, .003), .002, YT+.0035, .0025, D, false, 2);
    slab(rounded(new THREE.Shape(), [[112,118],[214,128],[220,150],[220,510],[214,532],[112,542],[104,520],[104,140]], .003), YT+.002, YT+.0055, .0015, D, false, 2);
    // vite della molla sul dorso della piastra
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0021,.0016,20), S); screw.position.set(X(82), YT+.0038, Z(332)); g.add(screw);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.0032,.0005,6,24), S); ring.rotation.x = Math.PI/2; ring.position.set(X(82), YT+.0034, Z(332)); g.add(ring);
    // perno e molle in acciaio visibili tra piastra e corpo
    [[135,205],[455,525]].forEach(([v0,v1])=>{
      const sp = new THREE.Mesh(new THREE.BoxGeometry(.0035,.006,(v1-v0)/K), S); sp.position.set(X(229), .004, Z((v0+v1)/2)); g.add(sp); });
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(.0018,.0018,Z(110)-Z(560),12), S); pin.rotation.x = Math.PI/2; pin.position.set(X(205), .0015, Z(335)); g.add(pin);

    // asse a gradini lungo Z: filetto, gola, controdado con scanalatura, mozzo nero a cono
    const cyl = (r0, r1, z0, z1, mat, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    cyl(.0066, .0066, 0, Z(830), S);
    for(let z=.001; z<Z(832); z+=.0012){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0067,.00045,4,24), S); t.position.z = z; g.add(t); }
    cyl(.0085, .0085, Z(830), Z(812), D);
    cyl(.0101, .0101, Z(812), Z(790), S, 6);                          // controdado esagonale
    cyl(.0094, .0094, Z(790), Z(782), D);
    cyl(.0101, .0101, Z(782), Z(752), S, 6);
    cyl(.0100, .0100, Z(752), Z(688), D, 40);                         // mozzo nero lucido
    cyl(.0100, .0076, Z(688), Z(641), D, 40);                         // raccordo conico sotto il corpo
    cyl(.0076, .0076, Z(641), Z(150), D);                             // guscio dell'asse sotto il corpo
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0076, 20, 10, 0, Math.PI*2, 0, Math.PI/2), D); end.rotation.x = Math.PI/2; end.position.z = Z(150); g.add(end);

    attach(g, 'cleat', V(X(420), YT+.0015, Z(330)));
    return g;
  }
};
