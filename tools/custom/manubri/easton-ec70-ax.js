/* Easton EC70 AX: carbon gravel drop bar, 44 cm at the hoods, 120 mm drop, 80 mm reach, 16° flare.
   Round 31.8 mm clamp area, flattened outer tops, smooth shoulder, drops widest at mid-height, tight upturned hook. */
CUSTOM['manubri/easton-ec70-ax'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.12, roughness:.32});
    const c = V(.1, -.005);
    const smooth = (a, b, t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };

    // centreline of the right half, relative to the clamp centre (x forward, y up, z right)
    const R = [[0,0,0],[0,0,.08],[0,0,.165],
      [.011,.002,.196],[.031,.004,.221],[.056,.002,.236],[.075,-.011,.244],
      [.085,-.036,.252],[.083,-.066,.258],[.068,-.091,.253],[.044,-.106,.245],[.014,-.113,.236],[-.008,-.111,.228],[-.022,-.104,.222]];
    const pts = R.slice(1).reverse().map(p=>V(c.x+p[0], c.y+p[1], -p[2])).concat(R.map(p=>V(c.x+p[0], c.y+p[1], p[2])));
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');

    // section half-sizes [vertical, fore-aft] by arc length from the centre
    const sect = d=>{
      const ov = smooth(.055, .09, d) * (1 - smooth(.145, .2, d));
      const rr = .0159 + (.0128 - .0159) * smooth(.06, .2, d) + (.012 - .0128) * smooth(.24, .34, d);
      return [rr + (.0132 - rr) * ov, rr + (.0185 - rr) * ov];
    };

    const N = 420, S = 20, fr = path.computeFrenetFrames(N, false), up = V(0,1,0);
    const P = path.getSpacedPoints(N), L = path.getLength();
    const pos = [], idx = [];
    for(let i=0;i<=N;i++){
      const d = Math.abs(i/N - .5) * L, [a, b] = sect(d);
      const T = fr.tangents[i], Nn = fr.normals[i], Bn = fr.binormals[i];
      const u = up.clone().addScaledVector(T, -up.dot(T));
      const phi = u.length() > 1e-3 ? Math.atan2(u.dot(Bn), u.dot(Nn)) : 0;
      for(let j=0;j<S;j++){
        const th = j/S*Math.PI*2, q = th - phi;
        const r = 1/Math.sqrt(Math.pow(Math.cos(q)/a, 2) + Math.pow(Math.sin(q)/b, 2));
        const v = P[i].clone().addScaledVector(Nn, Math.cos(th)*r).addScaledVector(Bn, Math.sin(th)*r);
        pos.push(v.x, v.y, v.z);
      }
    }
    for(let i=0;i<N;i++) for(let j=0;j<S;j++){
      const a = i*S+j, b = i*S+(j+1)%S, cc = (i+1)*S+j, dd = (i+1)*S+(j+1)%S;
      idx.push(a, b, cc, b, dd, cc);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, B));

    // domed rubber end plugs closing the open bar ends
    [0, N].forEach(i=>{
      const T = path.getTangentAt(i/N).multiplyScalar(i ? 1 : -1);
      const plug = new THREE.Mesh(new THREE.SphereGeometry(.0118, 18, 8, 0, Math.PI*2, 0, Math.PI/2), m.tire);
      plug.scale.y = .5; plug.position.copy(P[i]); plug.quaternion.setFromUnitVectors(V(0,1,0), T); g.add(plug);
    });

    // short stem from the steerer clamp to the bar centre
    g.add(tube(V(0,0), V(c.x-.012, c.y), .0145, m.dark));
    const clamp = new THREE.Mesh(new THREE.CylinderGeometry(.019, .019, .04, 20), m.dark); g.add(clamp);
    return g;
  }
};
