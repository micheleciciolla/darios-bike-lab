/* Look Kéo Blade Carbon: corpo in carbonio a cuneo (12 mm sul naso, 19 mm sulla clip posteriore) con fianchi in sformo,
   contorno sfaccettato a smussi piani, clip posteriore rialzata con fessura, tasca posteriore a gradini con nervatura,
   naso con labbro a sbalzo e sottosquadro per il gancio della tacchetta, piastra d'acciaio con tacca profonda e due
   linguette, mozzo con raccordo conico, cilindro e flangia prima del filetto 9/16". Origine sulla pedivella, verso +Z. */
CUSTOM['pedali/look-keo-blade-carbon'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.15, roughness:.5});
    const S = m.metal; S.color.set(0xc4c2bc); S.metalness = .75; S.roughness = .42;
    const H = m.dark.clone(); H.name = 'nero_mozzo'; H.color.set(0x1d1d1d); H.metalness = .2; H.roughness = .6;
    const CF = m.dark.clone(); CF.name = 'carbonio'; CF.color.set(0x18181a); CF.metalness = .35; CF.roughness = .3;
    // coordinate dalla foto vista dall'alto (px, 6,6 px/mm), asse dell'alberino a u = 226; X accorciato del 4%
    const K = 6600, SX = .96, X = u => (226-u)/K*SX, Zp = v => (600-v)/K;
    const P2 = ([u,v]) => new THREE.Vector2(X(u), -Zp(v));          // forma nel piano XY, poi ruotata su XZ

    // poligono con spigoli appena raccordati (r in metri)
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
    // cuneo: piano piatto sotto la piastra, sale verso la clip (+X) e scende verso il naso (-X); il fondo sale sotto il naso
    const top = x => .0085 + (x > .0102 ? (x-.0102)*.08 : 0) - (x < -.0122 ? (-.0122-x)*.11 : 0);
    const bot = x => -.0085 + (x < -.006 ? (-.006-x)*.062 : 0);

    // estrusione rimappata tra y0(x) e y1(x); con draft i fianchi esterni rientrano verso il fondo (sformo)
    function slab(shape, y0, y1, bev, mat, opt={}){
      const t = .016, bt = Math.min(bev, t*.45);
      const geo = new THREE.ExtrudeGeometry(shape, {depth:t-2*bt, bevelEnabled:bt>0, bevelThickness:bt, bevelSize:bev, bevelOffset:-bev, bevelSegments:1, curveSegments:opt.cs||3});
      geo.rotateX(-Math.PI/2); geo.translate(0, bt, 0);
      const p = geo.attributes.position, poly = opt.draft ? opt.poly.map(([u,v])=>[X(u),Zp(v)]) : null;
      for(let i=0;i<p.count;i++){
        const x = p.getX(i), z = p.getZ(i), f = Math.min(1,Math.max(0,p.getY(i)/t)), a = y0(x), b = y1(x), y = a+(b-a)*f;
        p.setY(i, y);
        if(poly){ const d = opt.draft*(b-y), mv = inset(poly, x, z, bev*1.6+1e-5); if(mv){ p.setX(i, x+mv[0]*d); p.setZ(i, z+mv[1]*d); } }
      }
      geo.computeVertexNormals();
      const me = new THREE.Mesh(geo, mat); g.add(me); return me;
    }
    // direzione verso l'interno (a spigolo vivo: bisettrice a mitra) per un punto vicino al contorno esterno
    function inset(poly, x, z, thr){
      const n = poly.length, cand = [];
      let area = 0; for(let i=0;i<n;i++){ const a = poly[i], b = poly[(i+1)%n]; area += a[0]*b[1]-b[0]*a[1]; }
      const sg = area > 0 ? 1 : -1;
      for(let i=0;i<n;i++){
        const a = poly[i], b = poly[(i+1)%n], ex = b[0]-a[0], ez = b[1]-a[1], L = Math.hypot(ex,ez);
        const k = Math.max(0, Math.min(1, ((x-a[0])*ex+(z-a[1])*ez)/(L*L))), dx = x-(a[0]+ex*k), dz = z-(a[1]+ez*k);
        const dd = Math.hypot(dx,dz); if(dd < thr) cand.push([dd, -ez/L*sg, ex/L*sg]);
      }
      if(!cand.length) return null;
      // solo il lato (o i due lati dello spigolo) più vicino
      const dmin = Math.min(...cand.map(c=>c[0])), ns = cand.filter(c=>c[0] < dmin+2e-5).map(c=>[c[1],c[2]]);
      if(ns.length===1) return ns[0];
      const mx = ns[0][0]+ns[1][0], mz = ns[0][1]+ns[1][1], ml = Math.hypot(mx,mz)||1, c = (mx*ns[0][0]+mz*ns[0][1])/ml;
      return [mx/ml/Math.max(.4,c), mz/ml/Math.max(.4,c)];
    }
    const at = (dy, base=top) => x => base(x)+dy;

    // contorno: coda (+X) con smussi piani a 45°, spalla dritta a ~20° verso il naso, spigoli vivi sul naso
    const OUT = [[0,100],[54,44],[144,17],[228,0],[252,15],[296,54],[478,114],[490,136],[490,264],[478,286],
      [300,346],[282,366],[272,388],[224,396],[150,388],[54,362],[0,302]];
    // tasca posteriore larga ~20 mm (fessura, nervatura, gradino, fondo) e finestra anteriore che entra sotto il labbro
    const W1 = [[26,100],[60,62],[164,62],[164,340],[60,340],[26,302]];
    const W2 = [[298,104],[410,112],[446,134],[448,266],[410,290],[298,298]];
    const body = rounded(new THREE.Shape(), OUT, .001);
    body.holes.push(rounded(new THREE.Path(), W1.slice().reverse(), .001));
    body.holes.push(rounded(new THREE.Path(), W2.slice().reverse(), .0015));
    slab(body, bot, top, .0016, B, {draft:.21, poly:OUT});

    // clip posteriore: labbro rialzato di 4 mm su tutta la larghezza della piastra, fessura scura dietro
    slab(rounded(new THREE.Shape(), [[3,108],[24,86],[24,314],[3,292]], .001), at(-.001), at(.004), .0008, B);
    // tasca posteriore: fondo scuro, nervatura verticale sul bordo esterno, gradino, fondo sfaccettato in carbonio
    const floorY = at(-.0078);
    slab(rounded(new THREE.Shape(), W1, .001), at(.0012,bot), floorY, 0, H);
    slab(rounded(new THREE.Shape(), [[34,98],[46,86],[46,316],[34,304]], .0008), floorY, at(-.0005), .0005, B);
    slab(rounded(new THREE.Shape(), [[46,86],[72,66],[72,336],[46,316]], .0008), floorY, at(-.0040), .0006, B);
    const fw = (164-72)*SX/K, fz0 = Zp(336), fz1 = Zp(66), fh = (fz1-fz0)/2;
    [-1,1].forEach(sd=>{
      const f = new THREE.Mesh(new THREE.BoxGeometry(fw, .0014, fh), CF);
      f.position.set(X(118), top(X(118))-.0064, (fz0+fz1)/2+sd*fh/2); f.rotation.x = sd*.11; g.add(f);
    });
    const rib = (a, b, y) => g.add(tube(V(X(a[0]),y,Zp(a[1])), V(X(b[0]),y,Zp(b[1])), .0004, m.dark));
    [[84,118],[118,152]].forEach(([u0,u1])=>{ rib([u1,90],[u0,200],top(0)-.0058); rib([u0,200],[u1,310],top(0)-.0058); });

    // finestra anteriore: fondo che segue il cuneo, nervature a V, labbro del naso a sbalzo (sottosquadro ~4 mm)
    slab(rounded(new THREE.Shape(), W2, .0015), at(.0012,bot), at(-.0050), 0, H);
    [[312,342],[352,382],[392,422]].forEach(([u0,u1])=>{ const y = u => top(X(u))-.0046;
      g.add(tube(V(X(u0),y(u0),Zp(124)), V(X(u1),y(u1),Zp(200)), .00045, m.dark)); g.add(tube(V(X(u1),y(u1),Zp(200)), V(X(u0),y(u0),Zp(276)), .00045, m.dark)); });
    slab(rounded(new THREE.Shape(), [[420,128],[470,122],[484,140],[484,260],[470,278],[420,272]], .001), at(-.0019), at(.0008), .0007, B);
    // bordi rialzati della finestra anteriore lungo le spalle
    slab(rounded(new THREE.Shape(), [[300,64],[440,110],[444,126],[410,108],[300,100]], .001), at(-.0004), at(.0012), .0005, B);
    slab(rounded(new THREE.Shape(), [[300,302],[410,292],[444,274],[440,290],[300,336]], .001), at(-.0004), at(.0012), .0005, B);

    // piastra in acciaio con tacca profonda (~6 mm) sul lato del naso, spigoli quasi vivi
    const plate = rounded(new THREE.Shape(), [[158,80],[306,78],[310,124],[298,142],[266,148],[266,252],[298,258],[310,278],[308,322],[158,322],[154,200]], .0012);
    slab(plate, at(-.0006), at(.0020), .0005, S);
    [[188,247,100,114],[190,250,282,296]].forEach(([u0,u1,v0,v1])=>{
      const sl = new THREE.Mesh(new THREE.BoxGeometry((u1-u0)*SX/K, .0012, (v1-v0)/K), m.dark);
      sl.position.set(X((u0+u1)/2), top(0)+.0016, Zp((v0+v1)/2)); g.add(sl);
    });
    // linguette trapezoidali in linea con la piastra; quella verso la pedivella un po' più larga
    slab(rounded(new THREE.Shape(), [[182,14],[238,8],[274,58],[172,76]], .001), at(-.0008), at(.0018), .0005, S);
    slab(rounded(new THREE.Shape(), [[172,326],[284,342],[262,392],[180,394]], .001), at(-.0008), at(.0018), .0005, S);

    // mozzo lungo Z: filetto, flangia, cilindro del cuscinetto con smusso, raccordo conico che si apre nel corpo
    const cyl = (r0, r1, z0, z1, mat, seg=28) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r0, z1-z0, seg), mat);
      c.rotation.x = Math.PI/2; c.position.z = (z0+z1)/2; g.add(c); return c; };
    cyl(.0066, .0066, 0, .0125, m.dark);
    for(let z=.0012; z<.0120; z+=.0013){ const t = new THREE.Mesh(new THREE.TorusGeometry(.0068, .00045, 4, 24), m.dark); t.position.z = z; g.add(t); }
    cyl(.0088, .0088, .0125, .0145, m.dark, 36);                  // flangia alla base del filetto
    cyl(.0074, .0074, .0145, .0152, m.dark);                      // gola sotto il cilindro
    cyl(.0102, .0113, .0152, .0172, H, 36);                       // smusso inferiore del cilindro
    cyl(.0113, .0113, .0172, .0243, H, 36);
    cyl(.0107, .0107, .0243, .0250, m.dark, 36);                  // fuga tra cilindro e collo
    const prof = []; for(let i=0;i<=10;i++){ const k = i/10; prof.push(new THREE.Vector2(.0090+.0032*k*k, .0250+k*.0080)); }
    const neck = new THREE.Mesh(new THREE.LatheGeometry(prof, 40), B); neck.rotation.x = Math.PI/2; neck.scale.set(1,1,.7); g.add(neck);
    // guscio dell'asse sotto il corpo, fino a metà pedale
    cyl(.0086, .0086, .0322, .074, B);
    const end = new THREE.Mesh(new THREE.SphereGeometry(.0086, 20, 10, 0, Math.PI*2, 0, Math.PI/2), B); end.rotation.x = Math.PI/2; end.position.z = .074; g.add(end);

    attach(g, 'cleat', V(X(232), top(0)+.0020, Zp(200)));
    return g;
  }
};
