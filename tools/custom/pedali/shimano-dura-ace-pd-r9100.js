/* Shimano Dura-Ace PD-R9100: corpo in carbonio scolpito (più alto verso l'aggancio, sottile sul naso, sottosquadro smussato),
   grande finestra a D davanti, intaglio a V dietro il ponte, due asole oblique sui fianchi, tre appoggi grigi,
   gruppo d'aggancio posteriore a D (retro ad arco R 38 mm, pannello posteriore e faccetta inclinata, cappucci delle
   cerniere agli angoli) con finestrelle e molle, mozzo nero a collare conico, due dadi esagonali, flangia e filetto 9/16".
   Origine sulla punta del filetto, pedale destro verso +Z, naso avanti (+X), aggancio dietro (-X). */
CUSTOM['pedali/shimano-dura-ace-pd-r9100'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const D = m.dark; D.color.set(0x0e0e0e); D.metalness = .25; D.roughness = .4;
    const GR = m.grey; GR.color.set(0x57534c); GR.metalness = .05; GR.roughness = .7;
    const S = m.metal; S.color.set(0xe0e0de); S.metalness = .55; S.roughness = .3;
    // coordinate dalla foto originale (877x960 px, 10 px/mm). La foto mostra il pedale sinistro:
    // per il destro si specchia in X, così il naso va avanti (+X) e l'aggancio dietro (-X).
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
    // arco posteriore a D: punti (u,v) di un cerchio di raggio R px con il punto più arretrato in u0
    const arc = (u0, R, v0, v1, n=10) => { const o = []; for(let i=0;i<=n;i++){ const v = v0+(v1-v0)*i/n; o.push([u0+R-Math.sqrt(R*R-(v-330)*(v-330)), v]); } return o; };
    // estrusione lungo +Y da y0 a y1 con smusso; deform(x,y,z,t) riceve t = quota relativa 0..1
    function slab(shape, y0, y1, bev, mat, segs=1, deform=null, steps=1){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, steps, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:segs, curveSegments:3});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(deform){ const p = geo.attributes.position, v = new THREE.Vector3();
        for(let i=0;i<p.count;i++){ v.set(p.getX(i), p.getY(i), p.getZ(i)); deform(v, (v.y-y0)/t); p.setXYZ(i, v.x, v.y, v.z); }
        geo.computeVertexNormals(); }
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }

    // corpo: 13 mm sull'asse, il piano scende verso il naso e il fondo sale (naso ~7 mm), rotaie posteriori più sottili
    const YB = -.004, YT = .009;
    const top = x => YT - (x > .008 ? (x-.008)*.07 : 0) + (x < -.010 ? Math.min(.0015, (-.010-x)*.11) : 0);
    const bot = x => YB + (x > .006 ? (x-.006)*.09 : 0) + (x < -.012 ? (-.012-x)*.12 : 0);
    const xc = .018, zc = Z(320);
    const inWin = v => v.x > X(495) && v.x < X(815) && v.z < Z(140) && v.z > Z(520);
    const bodyDeform = (v, t) => {
      const x = v.x; v.y = bot(x) + t*(top(x)-bot(x));
      if(inWin(v)) return;                                              // pareti della finestra dritte
      const k = .07*Math.max(0, 1-t/.45);                               // sottosquadro smussato verso il centro
      v.x = xc + (v.x-xc)*(1-k*.6); v.z = zc + (v.z-zc)*(1-k);
    };

    // contorno: rotaie posteriori fino all'aggancio, intaglio a V dietro il ponte, naso quasi dritto con angoli larghi
    const OUT = [[182,72],[238,62],[262,40],[293,14],[313,6],[412,0],[466,7],[545,31],[697,102],[818,162],[862,196],[876,240],
      [877,420],[864,462],[817,496],[681,570],[525,641],[341,641],[323,637],[306,597],[291,590],[182,590],
      [182,528],[244,528],[248,472],[322,424],[332,404],[332,256],[322,236],[248,188],[244,132],[182,132]];
    const WIN = [[500,150],[562,153],[750,188],[788,210],[804,248],[810,300],[810,405],[802,443],[778,468],[742,480],[553,512],[500,513]];
    const SL1 = [[533,57],[662,113],[683,143],[570,113]], SL2 = [[533,599],[570,543],[683,513],[662,543]];
    const body = rounded(new THREE.Shape(), OUT, .0045);
    body.holes.push(rounded(new THREE.Path(), WIN, .007));
    [SL1, SL2].forEach(sl => body.holes.push(rounded(new THREE.Path(), sl, .0012)));
    slab(body, YB, YT, .0022, B, 2, bodyDeform, 2);
    // fondo nero delle asole, ribassato
    [SL1, SL2].forEach(sl => slab(rounded(new THREE.Shape(), sl, .0012), .001, .0035, 0, D));

    // appoggi grigi della tacchetta, 1,5 mm sopra il piano inclinato
    const onTop = (v, t) => { v.y += top(v.x) - YT; };
    const PADS = [
      [[335,55],[343,69],[391,69],[416,81],[463,153],[489,128],[537,122],[544,114],[505,45],[466,22],[377,20],[360,28]],
      [[543,554],[540,541],[488,530],[468,505],[415,576],[394,586],[342,586],[333,603],[370,637],[467,637],[492,625],[513,604]],
      [[338,244],[452,247],[462,262],[462,398],[452,413],[338,416]]];
    PADS.forEach(p => slab(rounded(new THREE.Shape(), p, .0028), YT-.001, YT+.0015, .0007, GR, 1, onTop));

    // gruppo d'aggancio: base a D (retro ad arco R 38 mm) a filo del corpo, cappucci delle cerniere agli angoli,
    // pannello posteriore quasi piano e faccetta che scende verso il labbro anteriore
    const BASE = [[188,68],[188,592],[66,592],[56,574]].concat(arc(0, 380, 548, 112)).concat([[56,86],[66,68]]);
    slab(rounded(new THREE.Shape(), BASE, .003), .001, .0095, .0028, D, 3);
    [[[60,66],[124,66],[128,112],[64,114]], [[64,546],[128,548],[124,594],[60,594]]].forEach(c =>
      slab(rounded(new THREE.Shape(), c, .0025), .006, .0118, .0012, D, 2));
    const yR = .0146, yL = .0108;                                     // dorso dietro e labbro anteriore
    const REAR = [[112,112],[112,548],[70,548]].concat(arc(6, 380, 540, 120)).concat([[70,112]]);
    slab(rounded(new THREE.Shape(), REAR, .0025), .006, yR, .0026, D, 3, (v, t) => {
      const r = Math.max(0, Math.min(1, (X(112)-v.x)/(X(112)-X(6))));
      v.y = .006 + t*(yR - .0016*r*r - .006); });
    const FRONT = [[108,112],[186,128],[192,198],[226,204],[234,230],[237,330],[234,430],[226,456],[192,462],[186,532],[108,548]];
    const ptop = x => yR - Math.min(1, Math.max(0, (x-X(110))/(X(237)-X(110))))*(yR-yL);
    slab(rounded(new THREE.Shape(), FRONT, .0025), .006, yR, .0018, D, 2, (v, t) => { v.y = .006 + t*(ptop(v.x)-.006); });
    // vite della molla sul dorso del pannello posteriore
    const sy = yR - .0016*Math.pow((X(112)-X(82))/(X(112)-X(6)), 2);
    const screw = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0021,.0016,20), S); screw.position.set(X(82), sy, Z(332)); g.add(screw);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(.0032,.0005,6,24), S); ring.rotation.x = Math.PI/2; ring.position.set(X(82), sy-.0003, Z(332)); g.add(ring);
    // molle in acciaio viste attraverso le due finestrelle tra piastra e corpo
    [[126,212],[448,534]].forEach(([v0,v1])=>{
      const b = new THREE.Mesh(new THREE.CylinderGeometry(.0015,.0015,(v1-v0)/K,12), S); b.rotation.x = Math.PI/2; b.position.set(X(216), .0045, Z((v0+v1)/2)); g.add(b);
      const w = new THREE.Mesh(new THREE.CylinderGeometry(.0008,.0008,(v1-v0)/K,8), S); w.rotation.x = Math.PI/2; w.position.set(X(232), .0025, Z((v0+v1)/2)); g.add(w); });

    // asse a gradini lungo Z: filetto, gola, rondella, flangia, dado esagonale 20 mm, mozzo nero con raccordo
    const cyl = (r0, r1, z0, z1, mat, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    cyl(.0063, .0063, 0, Z(855), S);
    for(let z=.0008; z<Z(857); z+=.00127){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0064,.00048,4,24), S); t.position.z = z; g.add(t); }
    cyl(.0059, .0059, Z(855), Z(832), S);                              // gola
    cyl(.0078, .0084, Z(832), Z(825), S); cyl(.0084, .0080, Z(825), Z(818), S);   // flangia bombata
    cyl(.0074, .0074, Z(818), Z(808), D);
    cyl(.0098, .0098, Z(808), Z(790), S, 6);                           // controdado esagonale, 17 mm
    cyl(.0084, .0084, Z(790), Z(785), D);
    cyl(.01155, .01155, Z(785), Z(756), S, 6);                         // dado esagonale, 20 mm sulle facce
    cyl(.0101, .0101, Z(756), Z(752), S, 40);                          // rondella sottile
    cyl(.0100, .0100, Z(752), Z(685), D, 40);                          // collare nero lucido, 20 mm
    cyl(.0100, .0078, Z(685), Z(641), D, 40);                          // raccordo conico sotto il corpo
    cyl(.0076, .0076, Z(641), Z(150), D);                              // guscio dell'asse sotto il corpo
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0076, 20, 10, 0, Math.PI*2, 0, Math.PI/2), D); end.rotation.x = Math.PI/2; end.position.z = Z(150); g.add(end);

    attach(g, 'cleat', V(X(420), YT+.0015, Z(330)));
    return g;
  }
};
