/* Crankbrothers Candy 7: corpo esagonale piatto in alluminio con finestra centrale, ponti pieni alle due estremità,
   meccanismo a "frusta" (due ali a telaio quadro + molla a 3 spire) sul perno. Origine = filetto pedivella, pedale verso +Z. */
CUSTOM['pedali/crankbrothers-candy-7'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.5, roughness:.38});
    const alu = new THREE.MeshStandardMaterial({name:'alluminio', color:0xa8a8a8, metalness:.35, roughness:.35});
    const wingM = new THREE.MeshStandardMaterial({name:'ali_acciaio', color:0x6f6c68, metalness:.35, roughness:.4});
    const springM = new THREE.MeshStandardMaterial({name:'molla', color:0x0e0e0e, metalness:.3, roughness:.28});
    const T = .0085, bv = .0012;                // mezzo spessore del corpo (Y) e smusso degli spigoli
    // contorno in pianta (x = X, y = Z), metà destra; lo smusso dell'estrusione allarga di bv
    const half = [[.0088,.0265],[.0095,.0366],[.0360,.0527],[.0360,.0869],[.0102,.1040]].map(([x,z])=>[x-bv,z+(z<.07?bv:-bv)]);
    const outline = half.map(([x,z])=>[-x,z]).concat(half.slice().reverse());
    const win = [[.0135,.0498],[.0267,.0580],[.0267,.0845],[.0140,.0912]];
    const winPts = win.map(([x,z])=>[-x,z]).concat(win.slice().reverse());
    const shp = pts=>{ const sh=new THREE.Shape(); pts.forEach(([x,z],i)=> i? sh.lineTo(x,-z) : sh.moveTo(x,-z)); return sh; };
    const plate = (pts, holes, y0, y1, b, mat)=>{
      const sh = shp(pts); (holes||[]).forEach(h=>sh.holes.push(shp(h)));
      const geo = new THREE.ExtrudeGeometry(sh,{depth:y1-y0-2*b, bevelEnabled:b>0, bevelThickness:b, bevelSize:b, bevelSegments:1, curveSegments:4});
      geo.rotateX(-Math.PI/2); geo.translate(0, y0+b, 0); return new THREE.Mesh(geo, mat);
    };
    // corpo: telaio esagonale a sezione rettangolare con finestra centrale e ponti pieni alle estremità
    g.add(plate(outline, [winPts], -T, T, bv, C));

    // blocchi di appoggio rialzati (sopra e sotto) sui due ponti, con battistrada a spina di pesce
    const pads = [[.0270,.0505],[.0905,.1035]], pw = .0102;
    [1,-1].forEach(sy=>pads.forEach(([z0,z1])=>{
      const rect = [[-pw,z0],[pw,z0],[pw,z1],[-pw,z1]];
      const p = plate(rect, null, sy>0? T-.0004 : -T-.0008, sy>0? T+.0008 : -T+.0004, .0003, C); g.add(p);
      for(let z=z0+.003; z<z1-.002; z+=.0042) [-1,1].forEach(sx=>{
        const rib = new THREE.Mesh(new THREE.BoxGeometry(.0105,.0007,.0011), C);
        rib.position.set(sx*.005, sy*(T+.0010), z); rib.rotation.y = sx*Math.PI/4; g.add(rib);
      });
    }));

    // inserti in alluminio sui fianchi (lato +X barretta trasversale, lato -X piastrina)
    const bar = new THREE.Mesh(new THREE.BoxGeometry(.0105,.0006,.0045), alu); bar.position.set(.0305,T+.0002,.0705); g.add(bar);
    const bar2 = bar.clone(); bar2.position.y = -T-.0002; g.add(bar2);
    [1,-1].forEach(sy=>{ const pl = plate([[-.0352,.0570],[-.0268,.0570],[-.0268,.0825],[-.0352,.0825]], null, sy>0? T-.0002 : -T-.0004, sy>0? T+.0004 : -T+.0002, .0002, alu); g.add(pl); });

    // perno: filetto, flangia, collo raccordato al corpo, poi tratto in acciaio visibile nella finestra
    const prof = [[0,0],[.0071,0],[.0071,.0137],[.0105,.0137],[.0105,.0162],[.0068,.0170],[.0066,.0225],[.0086,.0268],[0,.0268]];
    const lat = new THREE.Mesh(new THREE.LatheGeometry(prof.map(([r,z])=>new THREE.Vector2(r,z)),28), m.dark);
    lat.rotation.x = Math.PI/2; g.add(lat);
    for(let i=0;i<8;i++){ const th=new THREE.Mesh(new THREE.TorusGeometry(.0071,.0006,4,24), m.dark); th.position.z=.0012+i*.0016; g.add(th); }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.040,18), m.metal); sp.rotation.x=Math.PI/2; sp.position.z=.0705; g.add(sp);
    // tappo d'estremità esterno
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(.0086,.0097,.0062,24), alu);
    cap.rotation.x = Math.PI/2; cap.scale.z = .55; cap.position.z = .1068; g.add(cap);

    // ali a "frusta": due telai quadri in barra quadra 5 mm, inclinati in senso opposto attorno al perno
    const wire = .0048;
    const bail = (hx, z0, z1, tilt)=>{
      const b = new THREE.Group(), L = z1-z0;
      [-1,1].forEach(sx=>{ const side=new THREE.Mesh(new THREE.BoxGeometry(wire,wire,L+wire), wingM); side.position.set(sx*hx,0,(z0+z1)/2); b.add(side); });
      [z0,z1].forEach(z=>{ const cr=new THREE.Mesh(new THREE.BoxGeometry(2*hx+wire,wire,wire), wingM); cr.position.set(0,0,z); b.add(cr); });
      b.rotation.z = tilt; return b;
    };
    g.add(bail(.0175, .0560, .0860, .42));
    g.add(bail(.0160, .0540, .0835, -.42));

    // molla a 3 spire attorno al perno, con il braccio che scende sull'ala
    const hel = [], R = .0090, z0 = .0615, pitch = .0058, N = 3;
    for(let i=0;i<=N*24;i++){ const a=i/24*Math.PI*2; hel.push(V(R*Math.cos(a), R*Math.sin(a), z0+pitch*i/24)); }
    const end = hel[hel.length-1];
    const legPts = [end, V(end.x*.6, end.y*.6+.002, end.z+.002), V(-.004,.006,.0835)];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(hel),120,.002,8,false), springM));
    g.add(curve([V(R,0,z0), V(.010,-.004,z0-.004), V(.0175,-.006,.0565)], .002, springM));
    g.add(curve(legPts, .002, springM));

    attach(g,'cleat',V(0,.011,.0705));
    return g;
  }
};
