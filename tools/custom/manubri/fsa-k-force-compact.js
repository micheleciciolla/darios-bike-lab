/* FSA K-Force Compact: carbon compact drop bar, 400 mm c-c, reach 80 mm, drop 125 mm, 31.8 mm clamp.
   Origin on the stem's steerer clamp; bar centre at c. */
CUSTOM['manubri/fsa-k-force-compact'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.25, roughness:.4});
    const c = V(.1, -.005), o = V(0, 0);
    g.add(tube(o, c, .0135, m.dark));

    // Right half of the centreline (x forward, y up, z out), relative to c.
    const half = [
      [0, 0, 0], [0, -.0006, .065], [.002, -.0025, .11], [.005, -.0045, .155],
      [.024, -.009, .186], [.052, -.022, .199], [.076, -.048, .202],
      [.08, -.075, .203], [.076, -.095, .205],
      [.055, -.115, .208], [.025, -.127, .21], [-.008, -.124, .21]
    ];
    const pts = [];
    for (let i = half.length - 1; i > 0; i--) { const p = half[i]; pts.push(V(c.x+p[0], c.y+p[1], -p[2])); }
    half.forEach(p => pts.push(V(c.x+p[0], c.y+p[1], p[2])));
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');

    // Cross-section from arc length off the centre: round clamp sleeve, flattened tops, round drops.
    const N = 260, RS = 28, P = path.getSpacedPoints(N), Lh = path.getLength() / 2;
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
    const sect = d => {
      const k1 = sm(.045, .08, d), k2 = sm(.14, .2, d);
      const rx = .0159 + (.0122 - .0159)*k1 + (.0125 - .0122)*k2;
      const ry = .0159 + (.0172 - .0159)*k1 + (.0125 - .0172)*k2;
      return [rx, ry];
    };

    // Rotation-minimising frames, seeded at the centre with N = +Y so the tops ovalise vertically.
    const T = P.map((p, i) => P[Math.min(N, i+1)].clone().sub(P[Math.max(0, i-1)]).normalize());
    const Nn = new Array(N+1), mid = N/2;
    Nn[mid] = V(0, 1, 0).sub(T[mid].clone().multiplyScalar(T[mid].y)).normalize();
    const carry = (from, to) => { const q = new THREE.Quaternion().setFromUnitVectors(T[from], T[to]);
      Nn[to] = Nn[from].clone().applyQuaternion(q); Nn[to].sub(T[to].clone().multiplyScalar(Nn[to].dot(T[to]))).normalize(); };
    for (let i = mid+1; i <= N; i++) carry(i-1, i);
    for (let i = mid-1; i >= 0; i--) carry(i+1, i);

    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const d = Math.abs(i - mid) / mid * Lh, [rx, ry] = sect(d);
      const n = Nn[i], b = T[i].clone().cross(n).normalize();
      for (let j = 0; j < RS; j++) {
        const a = j / RS * Math.PI * 2, ca = Math.cos(a), sa = Math.sin(a);
        pos.push(P[i].x + b.x*rx*ca + n.x*ry*sa, P[i].y + b.y*rx*ca + n.y*ry*sa, P[i].z + b.z*rx*ca + n.z*ry*sa);
      }
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < RS; j++) {
      const a = i*RS + j, b2 = i*RS + (j+1)%RS, c2 = (i+1)*RS + j, d2 = (i+1)*RS + (j+1)%RS;
      idx.push(a, c2, b2, b2, c2, d2);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, B));

    // Rounded end caps on the rearward hooks.
    [[0, -1], [N, 1]].forEach(([i, dir]) => {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(.0125, 20, 10, 0, Math.PI*2, 0, Math.PI/2), m.dark);
      cap.scale.set(1, .45, 1); cap.position.copy(P[i]);
      cap.quaternion.setFromUnitVectors(V(0, 1, 0), T[i].clone().multiplyScalar(dir)); g.add(cap);
    });

    // Slim rounded hoods sitting on the front of the bend, pointing forward.
    [-1, 1].forEach(sd => {
      const pr = [[0, .011], [.006, .0145], [.02, .0155], [.035, .0135], [.045, .011], [.05, .006], [.051, 0]];
      const hood = new THREE.Mesh(new THREE.LatheGeometry(pr.map(p => new THREE.Vector2(p[1], p[0])), 20), m.dark);
      hood.scale.set(1, 1, .62);
      hood.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, .25, 0).normalize());
      hood.position.set(c.x+.06, c.y-.026, sd*.2); g.add(hood);
      g.add(curve([V(c.x+.102, c.y-.02, sd*.2), V(c.x+.104, c.y-.055, sd*.201), V(c.x+.094, c.y-.095, sd*.203)], .0045, m.dark));
    });
    return g;
  }
};
