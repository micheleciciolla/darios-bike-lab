/* Crankbrothers Candy 7: corpo esagonale in alluminio con finestra centrale e fianchi rastremati, ponti pieni alle estremità,
   meccanismo a "frusta" (due ali ad anello chiuso + molla a 3 spire) sul perno. Origine = filetto pedivella, pedale verso +Z. */
CUSTOM['pedali/crankbrothers-candy-7'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.5, roughness:.38});
    const alu = new THREE.MeshStandardMaterial({name:'alluminio', color:0xa8a8a8, metalness:.45, roughness:.32});
    const wingM = new THREE.MeshStandardMaterial({name:'ali_acciaio', color:0x33302d, metalness:.45, roughness:.42});
    const springM = new THREE.MeshStandardMaterial({name:'molla', color:0x0e0e0e, metalness:.3, roughness:.28});
    const T = .0100, bv = .0012;                // mezzo spessore del corpo ai ponti (Y = 20 mm totali) e smusso degli spigoli
    // spessore relativo: pieno sui ponti centrali, si assottiglia verso i fianchi esterni (~13 mm al bordo)
    const thick = x=>{ const a=Math.abs(x); return a<=.012 ? 1 : 1-.35*Math.min(1,(a-.012)/.024); };
    const yAt = x=>T*thick(x);
    // contorno in pianta (x = X, y = Z), metà destra; lo smusso dell'estrusione allarga di bv
    const half = [[.0088,.0257],[.0095,.0348],[.0360,.0518],[.0360,.0856],[.0101,.1027]].map(([x,z])=>[x-bv,z+(z<.07?bv:-bv)]);
    const outline = half.map(([x,z])=>[-x,z]).concat(half.slice().reverse());
    // finestra esagonale: lati obliqui paralleli agli smussi esterni, fianchi larghi ~10,6 mm
    const win = [[.0104,.0502],[.0254,.0572],[.0254,.0802],[.0104,.0882]];
    const winPts = win.map(([x,z])=>[-x,z]).concat(win.slice().reverse());
    const shp = pts=>{ const sh=new THREE.Shape(); pts.forEach(([x,z],i)=> i? sh.lineTo(x,-z) : sh.moveTo(x,-z)); return sh; };
    // rettangolo arrotondato (centro cx,cz; semiassi hx,hz; raggio r) nello stesso piano di shp
    const rrect = (P, cx, cz, hx, hz, r)=>{
      const x0=cx-hx, x1=cx+hx, y0=-(cz+hz), y1=-(cz-hz);
      P.moveTo(x0+r,y0); P.lineTo(x1-r,y0); P.quadraticCurveTo(x1,y0,x1,y0+r); P.lineTo(x1,y1-r); P.quadraticCurveTo(x1,y1,x1-r,y1);
      P.lineTo(x0+r,y1); P.quadraticCurveTo(x0,y1,x0,y1-r); P.lineTo(x0,y0+r); P.quadraticCurveTo(x0,y0,x0+r,y0); return P;
    };
    const extrude = (sh, y0, y1, b, mat, taper)=>{
      const geo = new THREE.ExtrudeGeometry(sh,{depth:y1-y0-2*b, bevelEnabled:b>0, bevelThickness:b, bevelSize:b, bevelSegments:b>.0005?2:1, curveSegments:5});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+b, 0);
      if(taper){ const p=geo.attributes.position; for(let i=0;i<p.count;i++) p.setY(i, p.getY(i)*thick(p.getX(i))); geo.computeVertexNormals(); }
      return new THREE.Mesh(geo, mat);
    };
    const plate = (pts, holes, y0, y1, b, mat, taper)=>{
      const sh = shp(pts); (holes||[]).forEach(h=>sh.holes.push(shp(h)));
      return extrude(sh, y0, y1, b, mat, taper);
    };
    // corpo: telaio esagonale con finestra centrale, fianchi rastremati verso l'esterno
    g.add(plate(outline, [winPts], -T, T, bv, C, true));

    // tre scanalature longitudinali per fianco, sopra e sotto, lungo la faccia esterna verticale
    [1,-1].forEach(sy=>[1,-1].forEach(sx=>[.0338,.0320,.0302].forEach(x=>{
      const gr = new THREE.Mesh(new THREE.BoxGeometry(.0008,.0005,.0300), m.dark);
      gr.position.set(sx*x, sy*(yAt(x)-.00015), .0687); g.add(gr);
    })));

    // blocchi di appoggio rialzati (sopra e sotto) sui due ponti, con battistrada a intreccio di trattini obliqui
    const pads = [[.0352,.0495],[.0892,.1020]], pw = .0096;
    [1,-1].forEach(sy=>pads.forEach(([z0,z1])=>{
      const rect = [[-pw,z0],[pw,z0],[pw,z1],[-pw,z1]];
      g.add(plate(rect, null, sy>0? T-.0004 : -T-.0009, sy>0? T+.0009 : -T+.0004, .0003, C));
      let row = 0;
      for(let z=z0+.0022; z<z1-.0016; z+=.0030, row++) [-.0066,-.0022,.0022,.0066].forEach((x,col)=>{
        const rib = new THREE.Mesh(new THREE.BoxGeometry(.0034,.0006,.0008), C);
        rib.position.set(x, sy*(T+.0011), z); rib.rotation.y = ((row+col)%2? 1:-1)*Math.PI/4; g.add(rib);
      });
    }));

    // inserti in alluminio a metà fianco che sporgono dal bordo esterno; lato -X anche piastra rastremata sopra e sotto
    const block = (x0, x1, zc, dz)=>{
      const h = 2*Math.min(yAt(x0),yAt(x1)) - .0010;
      const b = new THREE.Mesh(new THREE.BoxGeometry(x1-x0, h, dz), alu); b.position.set((x0+x1)/2, 0, zc); g.add(b);
    };
    block(.0302, .0368, .0700, .0045);
    block(-.0368, -.0316, .0700, .0048);
    [1,-1].forEach(sy=>{
      const y = sy*yAt(.029);
      g.add(plate([[-.0257,.0580],[-.0290,.0558],[-.0316,.0574],[-.0316,.0790],[-.0290,.0808],[-.0257,.0786]], null, y-.0004, y+.0004, .0002, alu));
    });

    // perno: filetto 9/16" corto, flangia larga e sottile, mozzo tondo leggermente strozzato, poi tratto in acciaio nella finestra
    const prof = [[0,0],[.00715,0],[.00715,.0125],[.0101,.0125],[.0104,.0137],[.0104,.0145],[.0101,.0152],[.0070,.0152],
      [.0066,.0175],[.0062,.0200],[.0062,.0225],[.0065,.0250],[.0070,.0262],[0,.0262]];
    const lat = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r,z])=>new THREE.Vector2(r,z)),32), m.dark);
    lat.rotation.x = Math.PI/2; g.add(lat);
    for(let i=0;i<9;i++){ const th=new THREE.Mesh(new THREE.TorusGeometry(.00715,.0005,4,24), m.dark); th.position.z=.0010+i*.00127; g.add(th); }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.0055,.0055,.042,18), new THREE.MeshStandardMaterial({name:'perno', color:0x6e6e6e, metalness:.5, roughness:.35})); sp.rotation.x=Math.PI/2; sp.position.z=.0692; g.add(sp);
    // boccole sul perno su cui fanno perno le ali, sopra e sotto la molla
    [.0600,.0782].forEach(z=>{ const bu=new THREE.Mesh(new THREE.CylinderGeometry(.0068,.0068,.0036,20), alu); bu.rotation.x=Math.PI/2; bu.position.z=z; g.add(bu); });

    // tappo d'estremità esterno: blocchetto a spigoli arrotondati 18 x 12 x 5 mm che sporge dal ponte
    const capG = new THREE.ExtrudeGeometry(rrect(new THREE.Shape(), 0, 0, .0084, .0054, .0022),
      {depth:.0032, bevelEnabled:true, bevelThickness:.0009, bevelSize:.0006, bevelSegments:3, curveSegments:4});
    // rrect usa y=-z: qui il piano è X-Y del tappo, estruso lungo +Z
    capG.translate(0, 0, .1030); g.add(new THREE.Mesh(capG, alu));

    // ali a "frusta": due anelli chiusi in piatto d'acciaio (3,2 x 4,5 mm) a spigoli arrotondati, inclinati in senso opposto
    const bw = .0032, bh = .0045;
    const loop = (hx, hz, zc, dx, tilt)=>{
      const sh = rrect(new THREE.Shape(), dx, zc, hx, hz, .0050);
      sh.holes.push(rrect(new THREE.Path(), dx, zc, hx-bw, hz-bw, .0020));
      const mesh = extrude(sh, -bh/2, bh/2, .0006, wingM); mesh.rotation.z = tilt; g.add(mesh);
      return (x,z)=>V(x*Math.cos(tilt), x*Math.sin(tilt), z);   // punto sul piano medio dell'anello inclinato
    };
    const tA = .40, tB = -.40, zA = .0708, hzA = .0152, zB = .0708, hzB = .0125;
    const onA = loop(.0154, hzA, zA, .0016, tA);   // anello alto e stretto, lato +X sollevato
    const onB = loop(.0192, hzB, zB, -.0002, tB);  // anello basso e largo, lato -X sollevato

    // molla a 3 spire grosse e serrate attorno al perno tra le ali; entrambi i bracci sul lato +X:
    // in basso scende dritta sulla barra inferiore dell'anello alto, in alto sale sulla barra superiore dell'altro
    const R = .0092, rw = .0019, z0 = .0638, z1 = .0752, a0 = 1.3, aT = 6*Math.PI-1.0;
    const hel = [];
    for(let i=0;i<=96;i++){ const t=i/96, a=a0+t*aT; hel.push(V(R*Math.cos(a), R*Math.sin(a), z0+(z1-z0)*t)); }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel),200,rw,10,false), springM));
    const bot = hel[0], xt = .0048, barA = zA-hzA+bw/2, ya = onA(xt,barA).y + bh/2 + rw;
    g.add(curve([bot, V(.0040, .0092, z0-.0012), V(xt, .0086, z0-.0032), V(xt, .0082, z0-.0050),
      V(xt, ya+.0004, barA+.0028), V(xt, ya, barA)], rw, springM));
    const top = hel[hel.length-1], barB = zB+hzB-bw/2, yb = onB(.0080,barB).y + bh/2 + rw;
    g.add(curve([top, V(.0092, top.y+.0006, z1+.0016), V(.0088, yb+.0010, barB-.0020), V(.0080, yb, barB)], rw, springM));

    attach(g,'cleat',V(0,T+.001,.0700));
    return g;
  }
};
