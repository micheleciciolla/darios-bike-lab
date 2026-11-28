/* Selle SMP Dynamic: 278 x 140 mm, deep open channel from the stitched rear seam to the nose,
   split rear lobes, concave top and downward "eagle beak" nose. Origin = rail clamp centre, nose +X. */
CUSTOM['sellini/selle-smp-dynamic'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const L = .278, X0 = -L/2;
    // Monotone cubic interpolation of a table (u from the rear edge -> value).
    const table = (us, vs) => {
      const n = us.length, d = [], t = new Array(n).fill(0);
      for(let i=0;i<n-1;i++) d.push((vs[i+1]-vs[i])/(us[i+1]-us[i]));
      t[0] = d[0]; t[n-1] = d[n-2];
      for(let i=1;i<n-1;i++) t[i] = d[i-1]*d[i] <= 0 ? 0 : 2/(1/d[i-1] + 1/d[i]);
      return u => {
        if(u <= us[0]) return vs[0]; if(u >= us[n-1]) return vs[n-1];
        let i = 0; while(u > us[i+1]) i++;
        const h = us[i+1]-us[i], k = (u-us[i])/h, k2 = k*k, k3 = k2*k;
        return (2*k3-3*k2+1)*vs[i] + (k3-2*k2+k)*h*t[i] + (-2*k3+3*k2)*vs[i+1] + (k3-k2)*h*t[i+1];
      };
    };
    // Outer half-width in plan (measured from the product photo).
    const zo = table(
      [0, .0005, .001, .002, .004, .007, .01, .014, .0224, .032, .041, .046, .055, .0645, .0738, .0832, .0925, .1019, .1112, .1205, .1299, .1392, .1486, .1579, .1673, .1766, .186, .2, .214, .228, .242, .2514, .2607, .2654, .2701, .2727, .2747, .2763, .2773, .278],
      [.027, .031, .034, .038, .044, .049, .053, .058, .0647, .0687, .0701, .0701, .0687, .0659, .0619, .057, .0519, .0467, .0423, .0383, .035, .0327, .0304, .0287, .0271, .0262, .0252, .0241, .0229, .0215, .0199, .0185, .0171, .0159, .0137, .0115, .0092, .0068, .0045, 0]);
    // Inner edge: open rear V notch (~45 mm deep), closed stitched seam, then a U opening ~26 mm wide
    // narrowing into a ~13 mm slot that stays open almost to the nose and closes round 12 mm short of the tip.
    const zi = table(
      [0, .0005, .001, .002, .004, .007, .01, .014, .018, .0224, .026, .03, .034, .038, .042, .046, .092, .0945, .0965, .1005, .1055, .11, .115, .12, .124, .1285, .133, .138, .143, .148, .153, .163, .178, .2, .23, .25, .257, .2615, .2645, .2665, .278],
      [.027, .0245, .023, .021, .0188, .0166, .015, .0133, .0118, .0103, .0089, .0072, .0054, .0036, .0018, 0, 0, .004, .0066, .0094, .0114, .0124, .0128, .0127, .0124, .0118, .011, .0099, .009, .0082, .0076, .0071, .0068, .0067, .0066, .0065, .0062, .0052, .0032, 0, 0]);
    // Top height: raised rear wings, ~16 mm concave dip mid-seat, ridge, then the hooked "eagle beak" nose
    // dropping ~23 mm over the last 60 mm.
    const ytop = table([0, .015, .035, .06, .09, .12, .15, .18, .205, .218, .232, .245, .256, .266, .278], [.032, .0375, .0385, .035, .028, .0228, .0222, .0242, .0252, .0248, .0225, .0185, .0135, .0085, .0025]);
    // Thin shell + padding (~20 mm) with crisp, slightly drooping wing edges.
    const thick = table([0, .03, .07, .11, .16, .22, .278], [.019, .021, .021, .02, .018, .016, .013]);
    // End rounding so rear lobes and nose close as rounded caps instead of vertical edges.
    const endF = u => { const r = Math.min(1, u/.007), f = Math.min(1, (L-u)/.01); return Math.sqrt(1-(1-r)*(1-r)) * Math.sqrt(1-(1-f)*(1-f)); };
    const NS = 150, NP = 18, us = [];
    for(let i=0;i<=NS;i++){ const t = i/NS; us.push(L*(.55*t + .45*(.5-.5*Math.cos(Math.PI*t)))); }
    const sp = []; for(let j=0;j<=NP;j++) sp.push(-Math.cos(Math.PI*j/NP));
    const dome = z => -1.5*z*z;
    const sm = (a, b, u) => { const k = Math.min(1, Math.max(0, (u-a)/(b-a))); return k*k*(3-2*k); };
    const seam = u => sm(.03, .046, u) * (1 - sm(.088, .096, u)) + sm(.26, .268, u);
    const strip = (sgn, top, mat) => {
      const pos = [], idx = [];
      for(const u of us){
        const o = zo(u), inn = Math.min(zi(u), o), a = Math.max((o-inn)/2, 1e-5), zc = (o+inn)/2;
        const T = thick(u), e = endF(u), bt = .62*T*e, bb = .38*T*e, yc = ytop(u) - .62*T;
        // Inner side: soft crease along the closed seam, rounded lip on the open channel.
        const ni = 2.6 + 7.4*seam(u), no = 3.4, nb = 4.5;
        for(const sv of sp){
          const n = top ? (sv < 0 ? ni : no) : nb, f = Math.pow(Math.max(0, 1-Math.pow(Math.abs(sv), n)), 1/n);
          const z = zc + a*sv, y = top ? yc + bt*f : yc - bb*f;
          pos.push(X0+u, y + dome(z), sgn*z);
        }
      }
      const W = NP+1, flip = top !== (sgn < 0);
      for(let i=0;i<NS;i++) for(let j=0;j<NP;j++){
        const A = i*W+j, B = (i+1)*W+j, Cc = (i+1)*W+j+1, D = i*W+j+1;
        if(flip) idx.push(A,D,B, B,D,Cc); else idx.push(A,B,D, B,Cc,D);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
      g.add(new THREE.Mesh(geo, mat));
    };
    [-1, 1].forEach(sg => { strip(sg, true, C); strip(sg, false, m.dark); });
    // Shell underside height at a given x, for rails and nose cover.
    const bot = x => { const u = x - X0, T = thick(u); return ytop(u) - .62*T - .38*T*endF(u); };
    // One-piece stainless rail: bent loop hidden under the nose, ends plugged into the rear shell.
    const rp = [[-.104, bot(-.104)+.003, .034], [-.075, -.021, .028], [-.035, -.03, .022], [.02, -.03, .021], [.055, -.021, .019], [.09, bot(.09)+.002, .0165], [.112, bot(.112)+.002, .0138], [.123, bot(.123)+.002, .0105]];
    // Left rail rear->nose, loop under the nose, right rail nose->rear.
    const pts = rp.map(([x, y, z]) => V(x, y, -z));
    pts.push(V(.131, bot(.131)+.003, 0));
    rp.slice().reverse().forEach(([x, y, z]) => pts.push(V(x, y, z)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, .0035, 10, false), m.metal));
    // Low oval rail sockets under the wings and a small cover under the nose (no clamp blocks).
    [-1, 1].forEach(sg => { const pl = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), m.dark); pl.scale.set(.009, .004, .0065); pl.position.set(-.103, bot(-.103)+.001, sg*.034); g.add(pl); });
    const nc = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m.dark); nc.scale.set(.009, .005, .011); nc.position.set(.127, bot(.127)+.001, 0); g.add(nc);
    return g;
  }
};
