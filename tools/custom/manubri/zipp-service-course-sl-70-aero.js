/* Zipp Service Course SL-70 Aero: alloy drop bar, 42 cm c-c, 70 mm reach, 128 mm drop.
   Round 31.8 mm clamp bulging below a flat aero wing (47x19 mm) that sweeps into the drops in one piece. */
CUSTOM['manubri/zipp-service-course-sl-70-aero'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.3, roughness:.38});
    const c = V(.1, 0);
    const ss = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };

    // centreline of the right half relative to the clamp centre (x forward, y up, z right)
    const R = [[0,0,0],[0,0,.06],[0,0,.12],[.006,-.0005,.155],[.02,-.004,.18],[.037,-.013,.198],
      [.052,-.03,.208],[.064,-.052,.211],[.07,-.074,.212],[.064,-.097,.213],[.045,-.115,.214],
      [.016,-.1255,.215],[-.02,-.128,.215],[-.058,-.127,.214]];
    const pts = R.slice(1).reverse().map(p=>V(c.x+p[0], c.y+p[1], -p[2])).concat(R.map(p=>V(c.x+p[0], c.y+p[1], p[2])));
    const cv = new THREE.CatmullRomCurve3(pts, false, 'centripetal');
    const L = cv.getLength(), NS = 460, RS = 32;

    // section by arc length d from the centre: [fore-aft, vertical, lift of the section centre, wing amount]
    const sect = d=>{
      const kw = ss(.05, .09, d) * (1 - ss(.15, .2, d));
      const rr = .0159 + (.012 - .0159) * ss(.05, .2, d);
      const a = rr + (.0235 - rr) * kw, b = rr + (.0095 - rr) * kw;
      // keep the top surface level: flat wing sits high, round clamp bulges below
      const lift = (.0159 - b) * (1 - ss(.15, .2, d));
      return [a, b, lift, kw];
    };

    // parallel-transport frame along the path
    const P=[], T=[], N=[], Bn=[], S=[];
    for(let i=0;i<=NS;i++){ const u=i/NS; P.push(cv.getPointAt(u)); T.push(cv.getTangentAt(u).normalize()); S.push(sect(Math.abs(u-.5)*L)); }
    let n0 = V(0,1,0); n0.sub(T[0].clone().multiplyScalar(n0.dot(T[0]))).normalize();
    for(let i=0;i<=NS;i++){
      if(i){ const ax=new THREE.Vector3().crossVectors(T[i-1],T[i]); const sn=ax.length();
        if(sn>1e-9){ ax.divideScalar(sn); n0.applyAxisAngle(ax, Math.atan2(sn, T[i-1].dot(T[i]))); }
        n0.sub(T[i].clone().multiplyScalar(n0.dot(T[i]))).normalize(); }
      N.push(n0.clone()); Bn.push(new THREE.Vector3().crossVectors(T[i],n0).normalize());
    }
    const pos=[], idx=[];
    for(let i=0;i<=NS;i++){
      const [a,b,lift,kw]=S[i], d=Math.abs(i/NS-.5)*L;
      // section axes: on the tops "up" is world Y; on the drops the wider axis is world Z
      const onDrop = d > .2;
      const ref = onDrop ? V(0,0,1) : V(0,1,0);
      const r2 = ref.clone().addScaledVector(T[i], -ref.dot(T[i]));
      const phi = r2.length()>1e-4 ? Math.atan2(r2.dot(Bn[i]), r2.dot(N[i])) - Math.PI/2 : 0; // fore-aft axis angle
      // drops: slightly oval, 27 mm across, 24 mm fore-aft
      const da = onDrop ? .012 : a, db = onDrop ? .012 + .0015*ss(.24,.3,d) : b;
      const ctr = P[i].clone().addScaledVector(V(0,1,0), lift);
      // vertices stay at fixed angles in the transported frame (no twist); radius follows the rotated profile
      for(let j=0;j<RS;j++){ const t=j/RS*Math.PI*2, q=t-phi, cq=Math.cos(q), sq=Math.sin(q);
        // airfoil: round leading edge, slightly longer and thinner trailing edge
        const ae = da*(cq<0 ? 1+.08*kw : 1), be = db*(cq<0 ? 1-.38*kw*cq*cq : 1);
        const r = 1/Math.sqrt((cq/ae)*(cq/ae) + (sq/be)*(sq/be));
        const p = ctr.clone().addScaledVector(N[i], Math.cos(t)*r).addScaledVector(Bn[i], Math.sin(t)*r); pos.push(p.x,p.y,p.z); }
    }
    for(let i=0;i<NS;i++) for(let j=0;j<RS;j++){ const a=i*RS+j, b=i*RS+(j+1)%RS, c2=a+RS, d=b+RS; idx.push(a,c2,b, b,c2,d); }
    const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo,B));

    // rounded rubber end plugs
    [0,NS].forEach(i=>{ const out=T[i].clone().multiplyScalar(i?1:-1);
      const plug=new THREE.Mesh(new THREE.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2), m.tire); plug.scale.set(.0122,.004,.0122);
      plug.position.copy(P[i]); plug.quaternion.setFromUnitVectors(V(0,1,0),out); g.add(plug); });

    // short stem from the steerer clamp to the back of the bar clamp
    g.add(tube(V(0,0), V(c.x-.014, c.y), .0135, m.dark));
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(.0185,.0185,.034,24), m.dark); g.add(ring);

    // rounded hoods on the front curve of the drops, lever blades hanging below
    [-1,1].forEach(sd=>{ const z=sd*.2115;
      const body=new THREE.Mesh(new THREE.SphereGeometry(1,22,14), m.dark); body.scale.set(.036,.017,.0135);
      body.position.set(c.x+.075,c.y-.028,z); body.rotation.z=-.35; g.add(body);
      const horn=new THREE.Mesh(new THREE.SphereGeometry(1,16,10), m.dark); horn.scale.set(.012,.016,.0115);
      horn.position.set(c.x+.104,c.y-.02,z); g.add(horn);
      g.add(curve([V(c.x+.106,c.y-.032,z),V(c.x+.108,c.y-.062,z),V(c.x+.1,c.y-.09,z),V(c.x+.09,c.y-.108,z)], .0045, m.dark)); });
    return g;
  }
};
