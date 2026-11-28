/* Favero Assioma Duo: corpo a cuneo sfaccettato (alto dietro, punta bassa a spigoli dritti), asola alta dietro, finestra
   anteriore poligonale a parete costante, piastra in acciaio a clessidra con tacche profonde, attacco posteriore a cuscino
   con registro incassato, cerniera con occhioli e perno sporgente, pod del misuratore a parete dritta con gola e anello.
   Origine sulla pedivella, pedale destro verso +Z. La foto del catalogo è specchiata (la scritta sul pod si legge al
   contrario): qui la punta è a +X e l'attacco a -X come sulla bici. */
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
    // estrusione lungo +Y da y0 a y1 con smusso (1 segmento = faccetta piatta); lt(x)/lb(x) spostano il piano alto e quello basso
    function slab(shape, y0, y1, bev, mat, lt, lb, segs){
      const t = y1-y0, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:segs||1, curveSegments:3});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+bt, 0);
      if(lt || lb){ const p = geo.attributes.position; for(let i=0;i<p.count;i++){ const x = p.getX(i), f = Math.min(1,Math.max(0,(p.getY(i)-y0)/t));
        p.setY(i, p.getY(i)+(lt?lt(x):0)*f+(lb?lb(x):0)*(1-f)); } }
      geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    const cylZ = (r0, r1, z0, z1, mat, x=0, y=0, seg=32) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.set(x, y, (z0+z1)/2); g.add(c); return c; };
    const box = (u0, u1, v0, v1, y0, y1, mat) => { const b = new THREE.Mesh(new THREE.BoxGeometry(X(u1)-X(u0), y1-y0, Zp(v0)-Zp(v1)), mat);
      b.position.set((X(u0)+X(u1))/2, (y0+y1)/2, (Zp(v0)+Zp(v1))/2); g.add(b); return b; };
    // cuneo: dall'attacco alla punta il fondo sale di 9 mm e il piano alto di 3 mm (punta spessa ~6,8 mm)
    const ramp = (x, u0) => { const t = Math.min(1, Math.max(0, (x-X(u0))/(X(568)-X(u0)))); return t*t*(3-2*t); };
    const topLift = x => .0030*ramp(x, 340), botLift = x => .0090*ramp(x, 200);

    // telaio: punta a fianchi dritti con faccette agli spigoli e testa piatta corta, bracci posteriori fino alla cerniera
    const NOSE = [[386,14],[402,24],[505,66],[536,88],[568,172],[568,208],[536,292],[505,314],[402,356],[386,366]];
    const OUT = [[96,22],[240,12],...NOSE,[240,368],[96,358],[90,190]];
    // finestra anteriore: parete costante di ~8 mm che segue le faccette della punta, lato posteriore sotto la piastra
    const WIN = [[352,70],[484,102],[500,116],[525,180],[525,200],[500,264],[484,280],[356,310],[338,266],[329,190],[336,114]];
    const frame = rounded(new THREE.Shape(), OUT, .0012);
    frame.holes.push(rounded(new THREE.Path(), [[162,84],[246,84],[246,298],[162,298]], .0015));  // asola posteriore alta
    frame.holes.push(rounded(new THREE.Path(), WIN, .0008));
    // smusso piatto a ~40° su tutto il bordo: fa le faccette dei fianchi e della punta
    slab(frame, -.0062, .0066, .0030, B, topLift, botLift);

    // piastra in acciaio a clessidra: estremità svasate fin quasi al bordo, tacche laterali profonde a spigoli vivi
    const plate = rounded(new THREE.Shape(), [[232,8],[300,8],[304,20],[326,20],[330,8],[390,8],
      [374,30],[356,62],[340,100],[328,146],[321,190],[328,234],[340,280],[356,318],[374,350],[390,370],
      [330,370],[326,358],[304,358],[300,370],[232,370],
      [240,335],[262,294],[294,252],[260,218],[260,162],[294,128],[262,86],[240,45]], .0008);
    slab(plate, .0055, .0086, .0007, S);
    [[307,65],[307,312]].forEach(([u,v])=>{ const h = new THREE.Mesh(new THREE.CylinderGeometry(.0016,.0016,.0008,12), D);
      h.position.set(X(u), .0084, Zp(v)); g.add(h); });

    // attacco posteriore a cuscino: guscio con spigoli molto arrotondati e faccia posteriore convessa che sporge al centro
    slab(rounded(new THREE.Shape(), [[34,40],[140,40],[154,54],[154,332],[140,346],[34,346],[22,330],[22,244],[6,232],[0,212],
      [0,168],[6,148],[22,136],[22,56]], .0055), -.0075, .0158, .0045, B, null, null, 3);
    // piano superiore con il registro incassato: asola, fondo scuro, vite e scala di 5 tacche
    const pad = rounded(new THREE.Shape(), [[44,52],[136,52],[146,62],[146,324],[136,334],[44,334],[30,318],[30,68]], .004);
    pad.holes.push(rounded(new THREE.Path(), [[42,178],[94,178],[94,202],[42,202]], .0008));
    slab(pad, .0140, .0186, .0018, B, null, null, 3);
    box(32, 104, 168, 212, .0150, .0156, D);
    const scr = new THREE.Mesh(new THREE.CylinderGeometry(.0021,.0021,X(92)-X(44),16), T);
    scr.rotation.z = Math.PI/2; scr.position.set((X(44)+X(92))/2, .0158, Zp(190)); g.add(scr);
    for(let k=0;k<6;k++) box(46+k*8.6, 47.5+k*8.6, 172, 208, .0170, .0180, D);   // filetto della vite
    for(let k=0;k<5;k++) box(44+k*11, 48+k*11, 214, 224, .01845, .01865, D);    // tacche della scala di tensione
    // lama di ritenuta della tacchetta tra attacco e asola
    box(150, 162, 84, 298, .002, .0095, S);
    // cerniera: due occhioli Ø 8 mm alle estremità e perno che esce ~4 mm oltre il profilo
    const xh = X(126), yh = .0010;
    cylZ(.0021, .0021, Zp(368)-.0040, Zp(12)+.0040, T, xh, yh, 14);
    [[Zp(12)+.0040, Zp(12)+.0046],[Zp(368)-.0046, Zp(368)-.0040]].forEach(([a,b])=>cylZ(.0029,.0029,Math.min(a,b),Math.max(a,b),T,xh,yh,16));
    cylZ(.0040, .0040, Zp(46), Zp(10), D, xh, yh, 20);
    cylZ(.0040, .0040, Zp(370), Zp(336), D, xh, yh, 20);

    // pod del misuratore (profilo di rivoluzione lungo Z): filetto 9/16", collarino, anello in acciaio, gola, tamburo dritto, collo corto
    const lathe = (pts, mat, seg=48) => { const geo = new THREE.LatheGeometry(pts.map(([r,z])=>new THREE.Vector2(r,z)), seg);
      geo.rotateX(Math.PI/2); const me = new THREE.Mesh(geo, mat); g.add(me); return me; };
    const zt = .0155;                                             // filetto in vista
    cylZ(.0068, .0068, 0, zt, T, 0, 0, 24);
    for(let z=.001; z<zt-.0005; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.007,.0005,3,20), T); t.position.z = z; g.add(t); }
    const ringM = new THREE.MeshStandardMaterial({name:'pod-ring', color:0x6c706e, metalness:.6, roughness:.35});
    lathe([[.0068,zt],[.0098,zt],[.0098,.0168],[.0184,.0168],[.0190,.0174],[.0190,.0200],[.0186,.0205],[.0150,.0205]], ringM);
    lathe([[.0150,.0204],[.0172,.0204],[.0172,.0222],[.0150,.0222]], D);                         // gola scura
    lathe([[.0150,.0221],[.0189,.0221],[.0190,.0226],[.0190,.0346],[.0185,.0356],[.0174,.0362],[.0080,.0363]], D);
    lathe([[.0078,.0360],[.0080,.0360],[.0080,.0428],[.0086,.0436],[.0078,.0436]], D, 32);      // collo 16 x 7 mm
    box(246, 322, 368, 378, -.0045, .0040, D);                                                   // spalla del collo sotto il corpo
    // guscio dell'alberino sotto il corpo fino a metà pedale
    cylZ(.0088, .0088, Zp(362), Zp(150), B, 0, -.001, 28);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0088, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B);
    end.rotation.x = Math.PI/2; end.position.set(0, -.001, Zp(150)); g.add(end);
    const led = new THREE.Mesh(new THREE.SphereGeometry(.0013,8,8), new THREE.MeshStandardMaterial({name:'led', color:0x4fd16b, emissive:0x4fd16b}));
    led.position.set(.012, .0145, .030); g.add(led);

    attach(g, 'cleat', V(X(300), .0086, Zp(190)));
    return g;
  }
};
