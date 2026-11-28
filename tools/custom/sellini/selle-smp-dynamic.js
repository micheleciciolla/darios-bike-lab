/* Selle SMP Dynamic: 275 x 138 mm, deep open channel from the stitched rear seam to the nose,
   split rear lobes, concave top and downward "eagle beak" nose. Origin = rail clamp centre, nose +X. */
CUSTOM['sellini/selle-smp-dynamic'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), C = colorMat({metalness:.05, roughness:.6});
    const L = .275, X0 = -L/2;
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
      [0, .002, .007, .014, .021, .028, .036, .046, .056, .066, .076, .086, .096, .106, .116, .126, .14, .155, .17, .19, .21, .23, .245, .256, .264, .269, .2725, .2745, .275],
      [.03, .038, .049, .058, .064, .0675, .069, .069, .0675, .065, .06, .0545, .0495, .0445, .040, .0365, .0325, .029, .0272, .0258, .0247, .0232, .0212, .0188, .0158, .0128, .0095, .0055, 0]);
    // Inner edge: rear V notch, closed seam, then the tapered U channel up to 12 mm short of the tip.
    const zi = table(
      [0, .002, .007, .014, .021, .028, .034, .0875, .0885, .091, .095, .1, .107, .115, .125, .14, .16, .185, .215, .245, .255, .259, .2615, .263, .275],
      [.03, .023, .0155, .0115, .008, .0035, 0, 0, .0045, .009, .0128, .0158, .0175, .0178, .0168, .0138, .0108, .0088, .0080, .0075, .0068, .0055, .0035, 0, 0]);
    // Top height (concave: raised lobes, dip at x = -0.02, nose drops ~19 mm over the last 50 mm).
    const ytop = table([0, .02, .05, .09, .118, .16, .2, .225, .245, .26, .275], [.031, .035, .032, .026, .0225, .0232, .0242, .0225, .0175, .0115, .0055]);
    const thick = table([0, .05, .1, .16, .22, .275], [.03, .032, .03, .026, .022, .018]);
    // End rounding so rear lobes and nose close as rounded caps instead of vertical edges.
    const endF = u => { const r = Math.min(1, u/.009), f = Math.min(1, (L-u)/.011); return Math.sqrt(1-(1-r)*(1-r)) * Math.sqrt(1-(1-f)*(1-f)); };
    const NS = 150, NP = 18, us = [];
    for(let i=0;i<=NS;i++){ const t = i/NS; us.push(L*(.55*t + .45*(.5-.5*Math.cos(Math.PI*t)))); }
    const sp = []; for(let j=0;j<=NP;j++) sp.push(-Math.cos(Math.PI*j/NP));
    const dome = z => -.85*z*z;
    const sm = (a, b, u) => { const k = Math.min(1, Math.max(0, (u-a)/(b-a))); return k*k*(3-2*k); };
    const seam = u => sm(.008, .04, u) * (1 - sm(.0875, .1, u)) + sm(.258, .266, u);
    const strip = (sgn, top, mat) => {
      const pos = [], idx = [];
      for(const u of us){
        const o = zo(u), inn = Math.min(zi(u), o), a = Math.max((o-inn)/2, 1e-5), zc = (o+inn)/2;
        const T = thick(u), e = endF(u), bt = .6*T*e, bb = .4*T*e, yc = ytop(u) - .6*T;
        // Inner side: soft crease along the closed seam, rounded lip on the open channel.
        const ni = 2.4 + 7.6*seam(u), no = 2.3, nb = 4;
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
    const bot = x => { const u = x - X0, T = thick(u); return ytop(u) - .6*T - .4*T*endF(u); };
    // One-piece stainless rail: bent loop hidden under the nose, ends plugged into the rear shell.
    const rp = [[-.104, bot(-.104)+.003, .034], [-.075, -.021, .028], [-.035, -.03, .022], [.02, -.03, .021], [.055, -.021, .019], [.09, bot(.09)+.002, .0165], [.112, bot(.112)+.002, .0138], [.123, bot(.123)+.002, .0105]];
    const pts = rp.slice().reverse().map(([x, y, z]) => V(x, y, -z));
    pts.push(V(.131, bot(.131)+.003, 0));
    rp.forEach(([x, y, z]) => pts.push(V(x, y, z)));
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, .0035, 10, false), m.metal));
    // Rail plugs in the rear shell and a small cover under the nose (inside the plan outline).
    [-1, 1].forEach(sg => { const pl = new THREE.Mesh(new THREE.CylinderGeometry(.006, .007, .012, 14), m.dark); pl.position.set(-.103, bot(-.103)-.002, sg*.034); g.add(pl); });
    const nc = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), m.dark); nc.scale.set(.009, .005, .011); nc.position.set(.127, bot(.127)+.001, 0); g.add(nc);
    const cl = new THREE.Mesh(new THREE.BoxGeometry(.045, .018, .05), m.metal); cl.position.set(0, -.032, 0); g.add(cl);
    return g;
  }
};
