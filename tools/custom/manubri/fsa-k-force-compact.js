/* FSA K-Force Compact: carbon compact drop bar, 400 mm c-c, reach 80 mm, drop 125 mm, 31.8 mm clamp.
   Origin on the stem's steerer clamp; bar centre at c. */
CUSTOM['manubri/fsa-k-force-compact'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.25, roughness:.4});
    const c = V(.1, -.005), o = V(0, 0);
    // Slim stem: the frame has no stem of its own, so the bar needs it to reach the steerer clamp.
    g.add(tube(o, V(c.x - .014, c.y), .0112, m.dark));

    // Right half of the centreline (x forward, y up, z out), relative to c.
    // Level tops, wide smooth shoulder from |z| .14, drop c-c ~.398, ends flared gently to ~.408 and angled back-down.
    const half = [
      [0, 0, 0], [0, 0, .05], [0, 0, .10], [.001, 0, .125], [.004, -.001, .145],
      [.011, -.004, .162], [.022, -.009, .176], [.036, -.017, .187], [.051, -.028, .194],
      [.064, -.042, .198], [.074, -.058, .199], [.08, -.076, .199], [.078, -.092, .1995],
      [.068, -.107, .2], [.05, -.118, .2008], [.026, -.1245, .2018], [0, -.1265, .2028], [-.02, -.1305, .204]
    ];
    const pts = [];
    for (let i = half.length - 1; i > 0; i--) { const p = half[i]; pts.push(V(c.x+p[0], c.y+p[1], -p[2])); }
    half.forEach(p => pts.push(V(c.x+p[0], c.y+p[1], p[2])));
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');

    // Section by arc length from centre: 130 mm round 31.8 sleeve, short tapers to ovalised
    // tops (31 x 26.4, wide fore-aft), then down to round 23.8 through the shoulders.
    const N = 320, RS = 32, P = path.getSpacedPoints(N), Lh = path.getLength() / 2;
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x-a)/(b-a))); return t*t*(3-2*t); };
    const sect = d => {
      const k1 = sm(.065, .082, d), k2 = sm(.15, .25, d);
      const rx = .0159 + (.0155 - .0159)*k1 + (.0119 - .0155)*k2;
      const ry = .0159 + (.0132 - .0159)*k1 + (.0119 - .0132)*k2;
      return [rx, ry];
    };

    // Rotation-minimising frames, seeded at the centre with N = +Y (rx fore-aft, ry vertical on the tops).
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

    // Open bar ends: carbon wall ring plus a recessed dark bore, facing back and slightly down.
    [[0, -1], [N, 1]].forEach(([i, dir]) => {
      const t = T[i].clone().multiplyScalar(dir), r = .0119, q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), t);
      const ring = new THREE.Mesh(new THREE.RingGeometry(r*.8, r, RS), B);
      ring.quaternion.copy(q); ring.position.copy(P[i]); g.add(ring);
      const bore = new THREE.Mesh(new THREE.CylinderGeometry(r*.8, r*.8, .01, RS, 1, true), m.dark);
      bore.quaternion.setFromUnitVectors(V(0, 1, 0), t); bore.position.copy(P[i]).addScaledVector(t, -.005); g.add(bore);
      const floor = new THREE.Mesh(new THREE.CircleGeometry(r*.8, RS), m.dark);
      floor.quaternion.copy(q); floor.position.copy(P[i]).addScaledVector(t, -.01); g.add(floor);
    });

    return g;
  }
};
