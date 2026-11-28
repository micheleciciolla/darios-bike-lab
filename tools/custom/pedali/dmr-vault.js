/* DMR Vault: pedale flat in alluminio, piattaforma esagonale 101 x 105 mm con due finestre passanti,
   profilo concavo (17 mm ai bordi, 1,1 mm per faccia al centro), 18 pin per faccia e perno 9/16". Origine = foro della pedivella. */
CUSTOM['pedali/dmr-vault'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.45, roughness:.38});
    const zc = .064, H = .017, bt = .0012, bs = .0022, depth = H - 2*bt, W = .0505, Lh = .0525, K = .0011;

    // poligono [x, u] (u = z - zc) con spigoli raccordati (raggio r[i]) e lati lunghi suddivisi
    const roundPoly = (p, r, n=5)=>{
      const out = [];
      for(let i=0;i<p.length;i++){
        const a = p[(i+p.length-1)%p.length], b = p[i], c = p[(i+1)%p.length];
        const rr = Array.isArray(r) ? r[i] : r;
        const l1 = Math.hypot(b[0]-a[0], b[1]-a[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]);
        const d = Math.min(rr, l1*.45, l2*.45);
        if(d < 1e-5){ out.push([b[0], b[1]]); continue; }
        const p0 = [b[0]+(a[0]-b[0])*d/l1, b[1]+(a[1]-b[1])*d/l1], p2 = [b[0]+(c[0]-b[0])*d/l2, b[1]+(c[1]-b[1])*d/l2];
        for(let k=0;k<=n;k++){ const t=k/n, q=(1-t)*(1-t), w=2*t*(1-t), e=t*t;
          out.push([q*p0[0]+w*b[0]+e*p2[0], q*p0[1]+w*b[1]+e*p2[1]]); }
      }
      const fine = [];
      out.forEach((p,i)=>{ const q = out[(i+1)%out.length], L = Math.hypot(q[0]-p[0], q[1]-p[1]), k = Math.max(1, Math.ceil(L/.006));
        for(let j=0;j<k;j++) fine.push(new THREE.Vector2(p[0]+(q[0]-p[0])*j/k, zc+p[1]+(q[1]-p[1])*j/k)); });
      if(THREE.ShapeUtils.isClockWise(fine)) fine.reverse();
      return fine;
    };

    // sagoma esagonale: smussi lunghi (40% della larghezza, 12 mm di calo) verso tratti piatti di 19 mm ai due capi;
    // due tasche lunghe e basse sul fianco anteriore (+X)
    const pd = .006, P1 = [.032,.006], P2 = [-.004,-.031], Fh = .0095, Dz = .012;
    const outline = [[Fh,Lh],[W,Lh-Dz]];
    [P1,P2].forEach(([u1,u2])=> outline.push([W,u1],[W-pd,u1],[W-pd,u2],[W,u2]));
    outline.push([W,-Lh+Dz],[Fh,-Lh],[-Fh,-Lh],[-W,-Lh+Dz],[-W,Lh-Dz],[-Fh,Lh]);
    // spigoli esterni appena raccordati (3 mm), raggi delle tasche appena oltre lo smusso
    const radii = outline.map(p=> Math.abs(p[1])<.034 && Math.abs(p[0])>W-pd-1e-6 ? .0026 : .003);
    const shape = new THREE.Shape(roundPoly(outline, radii));

    // finestre: bordi alto e basso inclinati come l'esagono (lato interno 8 mm più lungo per capo), raggi grandi all'esterno
    const win = [[.008,.0375],[.034,.0295],[.034,-.0285],[.008,-.0365]], wr = [.005,.010,.010,.005];
    [-1,1].forEach(sx=> shape.holes.push(new THREE.Path(roundPoly(win.map(([x,u])=>[sx*x,u]), wr, 8))));

    const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:true, bevelThickness:bt, bevelSize:bs, bevelOffset:-bs, bevelSegments:1, curveSegments:6});
    geo.rotateX(Math.PI/2); geo.translate(0, depth/2, 0);
    // concavità lungo X: 1,1 mm più sottile sopra il perno su ciascuna faccia, sfuma solo vicino ai capi
    const conc = (x,u)=>{ const a=Math.min(1,Math.abs(x)/W), b=Math.min(1,Math.abs(u)/Lh); return K*(1-a*a)*(1-b*b*b*b); };
    const pos = geo.attributes.position, cap = [], yc = H/2-1e-6;
    for(let i=0;i<pos.count;i+=3){ const t = [0,1,2].every(k=>Math.abs(pos.getY(i+k))>yc); cap.push(t,t,t); }
    for(let i=0;i<pos.count;i++){ const y=pos.getY(i); pos.setY(i, y - Math.sign(y)*conc(pos.getX(i),pos.getZ(i)-zc)*Math.abs(y)/(H/2)); }
    geo.computeVertexNormals();
    // normali analitiche sulle facce, così la concavità sfuma senza sfaccettature
    const nrm = geo.attributes.normal;
    for(let i=0;i<pos.count;i++) if(cap[i]){ const x=pos.getX(i), u=pos.getZ(i)-zc, a=Math.min(1,Math.abs(x)/W), b=Math.min(1,Math.abs(u)/Lh);
      const dx=-2*K*a/W*Math.sign(x)*(1-b*b*b*b), dz=-4*K*b*b*b/Lh*Math.sign(u)*(1-a*a), sy=Math.sign(pos.getY(i));
      const n=new THREE.Vector3(-sy*dx, sy, -sy*dz).normalize(); nrm.setXYZ(i,n.x,n.y,n.z); }
    g.add(new THREE.Mesh(geo, C));

    // fondo delle tasche: 2 mm sotto la faccia verso l'interno, 4 mm sul bordo (rampa), sopra e sotto
    const rb = .0018, ro = .0042, x0 = W-pd-.0006;
    const stS = new THREE.Shape([[x0,-H/2+rb],[W,-H/2+ro],[W,H/2-ro],[x0,H/2-rb]].map(([x,y])=>new THREE.Vector2(x,y)));
    [P1,P2].forEach(([u1,u2])=>{
      const st = new THREE.Mesh(new THREE.ExtrudeGeometry(stS, {depth:u1-u2, bevelEnabled:false}), C);
      st.position.z = zc+u2; g.add(st);
    });

    // perno: filetto 9/16" x 20 TPI, flangia da 15 mm contro la pedivella, spalla da 13 mm e guarnizione
    const sp = [[0,0],[.0076,0],[.0076,.0012],[.0066,.0022],[.0065,.0098],[0,.0098]].map(([r,y])=>new THREE.Vector2(r,y));
    const sh = new THREE.Mesh(new THREE.LatheGeometry(sp, 28), m.metal); sh.rotation.x = Math.PI/2; g.add(sh);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.0068,.0068,.0019,24), m.dark);
    seal.rotation.x = Math.PI/2; seal.position.z = .0098+.00085; g.add(seal);
    const prof = [new THREE.Vector2(0,0), new THREE.Vector2(.0064,0)], pitch = .00127, L = .012;
    for(let y=0; y<L-1e-6; y+=pitch){ prof.push(new THREE.Vector2(.0071, y+pitch*.35), new THREE.Vector2(.0071, y+pitch*.5), new THREE.Vector2(.0063, y+pitch)); }
    prof.push(new THREE.Vector2(.0065, L), new THREE.Vector2(0, L));
    const thread = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), m.metal);
    thread.rotation.x = Math.PI/2; thread.position.z = -L; g.add(thread);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(.0046,.0046,.0008,6), m.dark);
    hex.rotation.x = Math.PI/2; hex.position.z = -L+.0003; g.add(hex);

    // 18 pin per faccia, perni corti separati sopra e sotto (sporgono ~4,5 mm); [x, u, sul gradino]
    const pins = [[.0115,.0445],[.0115,-.0435]].flatMap(([x,u])=>[[x,u],[-x,u]]);
    [-1,1].forEach(sx=>{
      [[.0400,.0390],[.0360,.0300],[.0390,.0010],[.0366,-.0285],[.0400,-.0385]].forEach(([x,u])=>pins.push([sx*x,u]));
      [[.0478,.0178],[.0478,-.0172]].forEach(([x,u])=>pins.push([sx*x,u,sx>0]));
    });
    const pinM = m.metal.clone(); pinM.color.set(0xd0d0d0); pinM.metalness = .55; pinM.roughness = .3;
    const pinG = L2 => new THREE.LatheGeometry([[0,0],[.0022,0],[.0022,L2-.0006],[.0016,L2],[0,L2]].map(([r,y])=>new THREE.Vector2(r,y)), 14);
    const gFace = pinG(.0065), gStep = pinG(.0085), sockG = new THREE.CylinderGeometry(.0011,.0011,.0004,6);
    pins.forEach(([x,u,step])=> [-1,1].forEach(sy=>{
      const base = (step ? H/2-rb-(ro-rb)*(x-x0)/(W-x0) : H/2-conc(x,u))-.002, len = step ? .0085 : .0065;
      const pin = new THREE.Mesh(step ? gStep : gFace, pinM);
      pin.position.set(x, sy*base, zc+u); if(sy<0) pin.rotation.x = Math.PI; g.add(pin);
      const sk = new THREE.Mesh(sockG, m.dark); sk.position.set(x, sy*(base+len+.0001), zc+u); g.add(sk);
    }));

    attach(g,'cleat',V(0,H/2,zc));
    return g;
  }
};
