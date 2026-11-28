/* Easton EC70 AX: carbon gravel drop bar, 120 mm drop, 80 mm reach, 16° flare.
   Round 31.8 mm clamp, flattened ergo tops, broad thick shoulders, drops tapering to 23.8 mm, inward-curling hooks. */
CUSTOM['manubri/easton-ec70-ax'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.12, roughness:.32});
    const c = V(.1, -.005);
    const sm = (a, b, t)=>{ const u = Math.min(1, Math.max(0, (t-a)/(b-a))); return u*u*(3-2*u); };
    const mix = (p, q, k)=>[p[0]+(q[0]-p[0])*k, p[1]+(q[1]-p[1])*k];

    /* right-half centreline relative to the bar centre, tagged with section half-sizes [vertical, fore-aft]:
       straight tops, 55 mm front-view shoulder radius sweeping forward, legs leaning 16°, hook curling in */
    const zT = .18, Rs = .055, th1 = (90-16)*Math.PI/180, fl = Math.tan(16*Math.PI/180);
    const ROUND = [.0159,.0159], OVAL = [.0099,.019], SHO = [.0156,.0156], END = [.0119,.0119];
    // raise the flattened sections so the top line seen from the front stays level with the clamp
    const lift = sec=>(ROUND[0] - Math.hypot(sec[0]*.944, sec[1]*.33))/.944;
    const half = [];
    for(let i=0;i<=34;i++){ const z = zT*i/34, k = z/zT;
      const sec = mix(mix(ROUND, OVAL, sm(.04, .15, z)), SHO, sm(.15, zT+.02, z));
      half.push([.004*k*k, -.0015*k*k + lift(sec), z, sec]); }
    const xT = .004, yT = -.0015, xS = .065;
    for(let i=1;i<=30;i++){ const th = th1*i/30;
      const sec = mix(mix(OVAL, SHO, sm(.15, zT+.02, zT+Rs*Math.sin(th))), SHO, sm(0, .6, th));
      half.push([xT + xS*(1-Math.cos(th/th1*Math.PI/2)), yT - Rs*(1-Math.cos(th)) + lift(sec), zT + Rs*Math.sin(th), sec]); }
    // side view: drop curve as an ellipse, front-most at 78 mm, bottom at -120 mm; z follows the 16° lean
    const yB = yT - Rs*(1-Math.cos(th1)), zB = zT + Rs*Math.sin(th1);
    const ex = .03, ey = -.07, ax = .048, ay = .05, ph0 = Math.asin((yB-ey)/ay);
    const xOff = xT + xS - (ex + ax*Math.cos(ph0));
    /* drop curve then hook (back, almost level); the inward curl rate dz/dw (w = side-view arc length)
       rises through the lower drop, peaks at the bottom and eases so the end points inward and a little up */
    const side = [];
    for(let i=0;i<=72;i++){ const ph = ph0 + (-Math.PI/2 - ph0)*i/72;
      side.push([ex + ax*Math.cos(ph) + xOff*(1-i/72), ey + ay*Math.sin(ph)]); }
    for(let i=1;i<=24;i++){ const u = i/24; side.push([ex - .045*u, ey - ay + .002*u]); }
    const rate = w=> w < .1 ? .55*sm(.015, .1, w) : .55 - .2*sm(.1, .155, w);
    let w = 0, zin = 0, ylo = yB;
    side.forEach((q, i)=>{
      if(i){ const dw = Math.hypot(q[0]-side[i-1][0], q[1]-side[i-1][1]); zin += rate(w + dw/2)*dw; w += dw; }
      ylo = Math.min(ylo, q[1]);
      if(i && i % 2 === 0) half.push([q[0], q[1], zB + (yB-ylo)*fl - zin, mix(SHO, END, sm(-.065, -.112, q[1]))]);
    });

    const pts = [], tags = [];
    half.slice(1).reverse().forEach(p=>{ pts.push(V(c.x+p[0], c.y+p[1], -p[2])); tags.push(p[3]); });
    half.forEach(p=>{ pts.push(V(c.x+p[0], c.y+p[1], p[2])); tags.push(p[3]); });
    const path = new THREE.CatmullRomCurve3(pts, false, 'centripetal');

    const N = 520, S = 24, fr = path.computeFrenetFrames(N, false), up = V(0,1,0);
    const P = path.getSpacedPoints(N);
    const pos = [], idx = [];
    for(let i=0;i<=N;i++){
      const f = path.getUtoTmapping(i/N) * (pts.length-1), i0 = Math.min(pts.length-2, Math.floor(f));
      const [a, b] = mix(tags[i0], tags[i0+1], f-i0);
      const T = fr.tangents[i], Nn = fr.normals[i], Bn = fr.binormals[i];
      const uu = up.clone().addScaledVector(T, -up.dot(T));
      const phi = uu.length() > 1e-3 ? Math.atan2(uu.dot(Bn), uu.dot(Nn)) : 0;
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
      const plug = new THREE.Mesh(new THREE.SphereGeometry(.0122, 18, 8, 0, Math.PI*2, 0, Math.PI/2), m.tire);
      plug.scale.y = .45; plug.position.copy(P[i]); plug.quaternion.setFromUnitVectors(V(0,1,0), T); g.add(plug);
    });

    // stem kept low behind the round clamp so it never shows above the tops seen from the front
    g.add(tube(V(0,-.035), V(c.x-.01, c.y-.006), .009, m.dark));
    return g;
  }
};
