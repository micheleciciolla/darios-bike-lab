/* DMR Vault: pedale flat in alluminio, piattaforma 105 x 100 mm a scudo con due finestre passanti, spina centrale
   sull'asse, profilo leggermente concavo (17 mm ai bordi), 18 pin per lato e perno 9/16" a gradini. Origine = foro della pedivella. */
CUSTOM['pedali/dmr-vault'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.45, roughness:.38});
    const zc = .058, H = .017, bt = .002, depth = H - 2*bt, W = .0525;

    // poligono con spigoli arrotondati (raggio r, n punti per raccordo); p = [x, u] con u = z - zc
    const roundPoly = (p, r, n=5)=>{
      const out = [];
      for(let i=0;i<p.length;i++){
        const a = p[(i+p.length-1)%p.length], b = p[i], c = p[(i+1)%p.length];
        const rr = Array.isArray(r) ? r[i] : r;
        const l1 = Math.hypot(b[0]-a[0], b[1]-a[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]);
        const d = Math.min(rr, l1*.45, l2*.45);
        if(d < 1e-5){ out.push(new THREE.Vector2(b[0], zc+b[1])); continue; }
        const p0 = [b[0]+(a[0]-b[0])*d/l1, b[1]+(a[1]-b[1])*d/l1], p2 = [b[0]+(c[0]-b[0])*d/l2, b[1]+(c[1]-b[1])*d/l2];
        for(let k=0;k<=n;k++){ const t=k/n, q=(1-t)*(1-t), w=2*t*(1-t), e=t*t;
          out.push(new THREE.Vector2(q*p0[0]+w*b[0]+e*p2[0], zc+q*p0[1]+w*b[1]+e*p2[1])); }
      }
      return out;
    };
    const mirror = half => half.concat(half.slice().reverse().filter(p=>p[0]>1e-6).map(p=>[-p[0], p[1]]));

    // sagoma vista dall'alto: punta lieve all'esterno, smussi grandi verso la pedivella, due tasche sui fianchi
    const pk = [[.005,.0145],[-.0195,-.0055]], dn = .0018;
    const side = [[W,.039]];
    pk.forEach(([u1,u2])=>{ side.push([W,u1],[W-dn,u1],[W-dn,u2],[W,u2]); });
    side.push([W,-.037]);
    const half = [[0,.050],[.017,.0485]].concat(side).concat([[.018,-.050],[0,-.050]]);
    const outline = mirror(half);
    const radii = outline.map(p=> Math.abs(p[0])<1e-6 ? 0 : Math.abs(Math.abs(p[0])-W)<1e-6 || Math.abs(Math.abs(p[0])-(W-dn))<1e-6 ? .0006 : .003);
    // le tasche hanno spigoli vivi, gli angoli esterni sono raccordati
    outline.forEach((p,i)=>{ if(Math.abs(Math.abs(p[0])-W)<1e-6 && (Math.abs(p[1]-.039)<1e-6 || Math.abs(p[1]+.037)<1e-6)) radii[i]=.004; });
    const shape = new THREE.Shape(roundPoly(outline, radii));

    // finestre passanti a trapezio, più strette verso la pedivella
    [-1,1].forEach(sx=>{
      const w = [[.008,.0395],[.032,.033],[.030,-.034],[.008,-.036]].map(([x,u])=>[sx*x,u]);
      shape.holes.push(new THREE.Path(roundPoly(sx>0 ? w : w.slice().reverse(), .006, 6)));
    });

    const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:true, bevelThickness:bt, bevelSize:bt, bevelOffset:-bt, bevelSegments:1, curveSegments:6});
    geo.rotateX(Math.PI/2); geo.translate(0, depth/2, 0);
    // concavità: ~1,4 mm più sottile al centro su entrambe le facce
    const conc = (x,z)=>{ const a=Math.min(1,Math.abs(x)/W), b=Math.min(1,Math.abs(z-zc)/.05); return .0014*(1-a*a)*(1-b*b); };
    const pos = geo.attributes.position, cap = [], yc = depth/2+bt-1e-6;
    for(let i=0;i<pos.count;i+=3){ const t = [0,1,2].every(k=>Math.abs(pos.getY(i+k))>yc); cap.push(t,t,t); }
    for(let i=0;i<pos.count;i++){ const y=pos.getY(i); pos.setY(i, y - Math.sign(y)*conc(pos.getX(i),pos.getZ(i))*Math.abs(y)/(H/2)); }
    geo.computeVertexNormals();
    // normali analitiche sulle facce piane, così la concavità sfuma senza sfaccettature
    const nrm = geo.attributes.normal;
    for(let i=0;i<pos.count;i++) if(cap[i]){ const x=pos.getX(i), u=pos.getZ(i)-zc, a=Math.min(1,Math.abs(x)/W), b=Math.min(1,Math.abs(u)/.05);
      const dx=-.0028*a/W*Math.sign(x)*(1-b*b), dz=-.0028*b/.05*Math.sign(u)*(1-a*a), sy=Math.sign(pos.getY(i));
      const n=new THREE.Vector3(-sy*dx, sy, -sy*dz).normalize(); nrm.setXYZ(i,n.x,n.y,n.z); }
    g.add(new THREE.Mesh(geo, C));

    // labbri sopra e sotto le tasche dei fianchi
    [-1,1].forEach(sx=> pk.forEach(([u1,u2])=> [-1,1].forEach(sy=>{
      const lip = new THREE.Mesh(new THREE.BoxGeometry(dn+.0004, .0035, u1-u2), C);
      lip.position.set(sx*(W-dn/2+.0002), sy*(H/2-bt-.00175), zc+(u1+u2)/2); g.add(lip);
    })));

    // bossolo del perno lungo la spina centrale, sporge di 4 mm verso la pedivella
    const boss = new THREE.Mesh(new THREE.CylinderGeometry(.009,.009,.097,24), C);
    boss.rotation.x = Math.PI/2; boss.scale.z = .84; boss.position.z = zc-.054+.0485; g.add(boss);
    const bossEnd = new THREE.Mesh(new THREE.CylinderGeometry(.0085,.0092,.0015,24), C);
    bossEnd.rotation.x = Math.PI/2; bossEnd.position.z = zc-.054+.00075; g.add(bossEnd);

    // perno: colletto da 14 mm, poi filetto 9/16" x 20 TPI con esagono da 8 mm in testa
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.007,.0075,.004,28), m.metal);
    collar.rotation.x = Math.PI/2; collar.position.z = .002; g.add(collar);
    const prof = [new THREE.Vector2(0,0), new THREE.Vector2(.0058,0)], pitch = .00127, L = .012;
    for(let y=0; y<L-1e-6; y+=pitch){ prof.push(new THREE.Vector2(.00625, y+pitch*.35), new THREE.Vector2(.00625, y+pitch*.5), new THREE.Vector2(.0056, y+pitch)); }
    prof.push(new THREE.Vector2(.0058, L), new THREE.Vector2(0, L));
    const thread = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), m.metal);
    thread.rotation.x = Math.PI/2; thread.position.z = -L; g.add(thread);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(.0046,.0046,.0008,6), m.dark);
    hex.rotation.x = Math.PI/2; hex.position.z = -L+.0003; g.add(hex);

    // pin passanti, sporgono ~4,5 mm su entrambe le facce
    const pins = [];
    [-1,1].forEach(sx=>{
      [[.0405,.038],[.0485,.016],[.0485,-.018],[.042,-.037]].forEach(([x,u])=>pins.push([sx*x,u]));   // binario esterno
      [[.0362,.0285],[.0385,-.001],[.0362,-.030]].forEach(([x,u])=>pins.push([sx*x,u]));              // bordo finestra
      pins.push([sx*.0115,.0435],[sx*.0115,-.0455]);                                                  // estremità
    });
    const pinM = m.metal.clone(); pinM.color.set(0xd0d0d0); pinM.metalness = .55; pinM.roughness = .3;
    const pl = (H+.009)/2, pinG = new THREE.LatheGeometry([[0,-pl],[.0017,-pl],[.0023,-pl+.0007],[.0023,pl-.0007],[.0017,pl],[0,pl]].map(([r,y])=>new THREE.Vector2(r,y)), 16);
    const sockG = new THREE.CylinderGeometry(.001,.001,H+.0092,6);
    pins.forEach(([x,u])=>{
      const pin = new THREE.Mesh(pinG, pinM); pin.position.set(x,0,zc+u); g.add(pin);
      const sk = new THREE.Mesh(sockG, m.dark); sk.position.set(x,0,zc+u); g.add(sk);
    });

    attach(g,'cleat',V(0,H/2,zc));
    return g;
  }
};
