/* Race Face Chester: pedale flat in nylon composito, piattaforma 110 x 100 mm a rettangolo arrotondato con due finestre
   passanti a trapezio, spina centrale rialzata con scanalature diagonali, 8 pin esagonali per finestra e perno 9/16". */
CUSTOM['pedali/race-face-chester'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.7});
    const zc = .059, W = .055, Lz = .050, H = .019, bt = .002, depth = H - 2*bt;

    // poligono con spigoli arrotondati (raggio r, n punti per raccordo); p = [x, u] con u = z - zc
    const roundPoly = (p, r, n=6)=>{
      const out = [];
      for(let i=0;i<p.length;i++){
        const a = p[(i+p.length-1)%p.length], b = p[i], c = p[(i+1)%p.length];
        const rr = Array.isArray(r) ? r[i] : r;
        const l1 = Math.hypot(b[0]-a[0], b[1]-a[1]), l2 = Math.hypot(c[0]-b[0], c[1]-b[1]);
        const d = Math.min(rr, l1*.45, l2*.45);
        const p0 = [b[0]+(a[0]-b[0])*d/l1, b[1]+(a[1]-b[1])*d/l1], p2 = [b[0]+(c[0]-b[0])*d/l2, b[1]+(c[1]-b[1])*d/l2];
        for(let k=0;k<=n;k++){ const t=k/n, q=(1-t)*(1-t), w=2*t*(1-t), e=t*t;
          out.push(new THREE.Vector2(q*p0[0]+w*b[0]+e*p2[0], zc+q*p0[1]+w*b[1]+e*p2[1])); }
      }
      return out;
    };

    // sagoma: rettangolo 110 x 100 con raccordi grandi; finestre più lunghe verso la spina
    const shape = new THREE.Shape(roundPoly([[W,Lz],[-W,Lz],[-W,-Lz],[W,-Lz]], .017, 8));
    [-1,1].forEach(sx=>{
      const w = [[.0100,.0300],[.0360,.0255],[.0360,-.0255],[.0100,-.0300]].map(([x,u])=>[sx*x,u]);
      shape.holes.push(new THREE.Path(roundPoly(sx>0 ? w.slice().reverse() : w, .006, 6)));
    });
    const geo = new THREE.ExtrudeGeometry(shape, {depth, bevelEnabled:true, bevelThickness:bt, bevelSize:bt, bevelOffset:-bt, bevelSegments:3, curveSegments:8});
    geo.rotateX(Math.PI/2); geo.translate(0, depth/2, 0);
    // concavità ~2,5 mm verso il centro e bordi d'attacco e d'uscita più sottili (17 mm)
    const pos = geo.attributes.position;
    for(let i=0;i<pos.count;i++){
      const x = pos.getX(i), y = pos.getY(i), a = Math.min(1, Math.abs(x)/W), b = Math.min(1, Math.abs(pos.getZ(i)-zc)/Lz);
      const dip = .0012*(1-a*a)*(1-b*b) + .001*Math.pow(a,4);
      pos.setY(i, y - Math.sign(y)*dip*Math.abs(y)/(H/2));
    }
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, C));

    // spina centrale sull'asse: 23 mm di spessore, fianchi inclinati verso le finestre
    const yt = .0115, sp = new THREE.Shape([[-.0068,yt],[-.0112,.0086],[-.0112,-.0086],[-.0068,-yt],[.0068,-yt],[.0112,-.0086],[.0112,.0086],[.0068,yt]].map(([x,y])=>new THREE.Vector2(x,y)));
    const sl = 2*Lz - .002, spGeo = new THREE.ExtrudeGeometry(sp, {depth:sl-.003, bevelEnabled:true, bevelThickness:.0015, bevelSize:.0008, bevelOffset:-.0008, bevelSegments:2});
    spGeo.translate(0, 0, zc - sl/2 + .0015);
    g.add(new THREE.Mesh(spGeo, C));
    // 5 scanalature diagonali alle due estremità della spina, sopra e sotto
    const grG = new THREE.BoxGeometry(.0128, .0005, .0007);
    [-1,1].forEach(sy=>[-1,1].forEach(su=>{
      for(let k=0;k<5;k++){
        const gr = new THREE.Mesh(grG, m.dark);
        gr.position.set(0, sy*(yt-.0001), zc + su*(.0345 + k*.0027)); gr.rotation.y = -su*.3; g.add(gr);
      }
    }));

    // perno 9/16": colletto in acciaio da 17 mm, guarnizione nera, filetto 13 mm verso la pedivella
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(.0086,.0086,.0072,28), m.metal);
    collar.rotation.x = Math.PI/2; collar.position.z = .0036; g.add(collar);
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(.0084,.0084,.0018,24), m.dark);
    seal.rotation.x = Math.PI/2; seal.position.z = .0079; g.add(seal);
    const prof = [new THREE.Vector2(0,0), new THREE.Vector2(.0066,0)], pitch = .00127, L = .013;
    for(let y=0; y<L-1e-6; y+=pitch){ prof.push(new THREE.Vector2(.00715, y+pitch*.35), new THREE.Vector2(.00715, y+pitch*.5), new THREE.Vector2(.0064, y+pitch)); }
    prof.push(new THREE.Vector2(.0066, L), new THREE.Vector2(0, L));
    const thread = new THREE.Mesh(new THREE.LatheGeometry(prof, 24), m.metal);
    thread.rotation.x = Math.PI/2; thread.position.z = -L; g.add(thread);
    const hex = new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.0008,6), m.dark);
    hex.rotation.x = Math.PI/2; hex.position.z = -L+.0003; g.add(hex);

    // 8 pin esagonali per finestra su ogni faccia, tutti sulla cornice, sporgono ~3,5 mm
    const pins = [];
    [-1,1].forEach(sx=>[-1,1].forEach(su=>{
      pins.push([sx*.0340, su*.0400], [sx*.0242, su*.0320], [sx*.0495, su*.0200], [sx*.0395, su*.0150]);
    }));
    const pinG = new THREE.CylinderGeometry(.0028,.0028,.0035,6), sockG = new THREE.CylinderGeometry(.0013,.0013,.0004,6);
    pins.forEach(([x,u])=>[-1,1].forEach(sy=>{
      const a = Math.min(1,Math.abs(x)/W), b = Math.min(1,Math.abs(u)/Lz);
      const top = H/2 - .0012*(1-a*a)*(1-b*b) - .001*Math.pow(a,4);
      const pin = new THREE.Mesh(pinG, m.dark); pin.position.set(x, sy*(top+.00155), zc+u); pin.rotation.y = .3; g.add(pin);
      const sk = new THREE.Mesh(sockG, m.metal); sk.position.set(x, sy*(top+.0034), zc+u); g.add(sk);
    }));

    attach(g,'cleat',V(0,yt,zc));
    return g;
  }
};
