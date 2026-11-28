/* Zipp Service Course SL-70 Aero: alloy drop bar, 42 cm c-c, 70 mm reach, 128 mm drop.
   Round 31.8 mm clamp below a flat aero wing (42x15 mm) that turns into the drops at a tight shoulder. */
CUSTOM['manubri/zipp-service-course-sl-70-aero'] = {
  build(type, s){
    const g = new THREE.Group(), m = mats(), B = colorMat({metalness:.3, roughness:.38});
    const c = V(.1, 0);
    const ss = (a,b,x)=>{ const t=Math.min(1,Math.max(0,(x-a)/(b-a))); return t*t*(3-2*t); };
    const mix = (p,q,k)=>p.map((v,i)=>v+(q[i]-v)*k);

    // sections: [chord semi (fore-aft), thickness semi, top exponent, bottom exponent, trailing-edge thinning]
    const CLAMP = [.016, .014, 1, 1, 0], WING = [.021, .0075, .62, .88, .22], DROP = [.0118, .013, .8, .8, 0];
    const zD = .2125, rS = .026, zT = zD - rS;          // drop centreline, front-view shoulder radius, end of the tops
    const kw = z=>ss(.044, .076, z);                     // clamp -> wing ramp (about 30 mm long)
    const top = z=>.016 - .01 * ss(.076, zT, z);        // wing top falls 10 mm towards the shoulders
    const yc = z=>.002 + (top(z) - WING[1] - .002) * kw(z); // centreline: 28 mm clamp sits 13 mm below the wing
    const y0 = yc(zT);

    // raw right-half centreline (relative to c) with section parameters
    const raw = [];
    for(let z=0; z<zT; z+=.0005) raw.push([0, yc(z), z, mix(CLAMP, WING, kw(z))]);
    // side view of the hook: forward, down over the 70 mm reach, then back along the bottom
    const side = new THREE.CatmullRomCurve3([[0,0],[.022,-.004],[.042,-.013],[.057,-.026],[.066,-.042],[.07,-.058],
      [.068,-.075],[.06,-.091],[.045,-.104],[.025,-.112],[.003,-.115],[-.02,-.115],[-.048,-.115]].map(p=>V(p[0],p[1])), false, 'centripetal');
    for(let i=1;i<=3000;i++){ const p = side.getPointAt(i/3000), dy = p.y, q = Math.min(1, -dy / rS);
      // front view: quarter circle of radius rS, then straight down with a slight bulge under the shoulder
      const z = zT + rS * Math.sqrt(Math.max(0, 1 - (1-q)*(1-q))) + .0018 * Math.exp(-Math.pow((dy + .05) / .02, 2));
      raw.push([p.x, y0 + dy, z, mix(WING, DROP, ss(.15, 1.7, -dy / rS))]); }

    // resample at even arc length
    const P=[], S=[]; let acc=0, next=0; const step=.0021;
    for(let i=0;i<raw.length;i++){
      if(i) acc += Math.hypot(raw[i][0]-raw[i-1][0], raw[i][1]-raw[i-1][1], raw[i][2]-raw[i-1][2]);
      if(acc >= next || i===raw.length-1){ P.push(V(c.x+raw[i][0], c.y+raw[i][1], raw[i][2])); S.push(raw[i][3]); next += step; }
    }
    const NS = P.length - 1, RS = 32;
    const T = P.map((p,i)=>P[Math.min(NS,i+1)].clone().sub(P[Math.max(0,i-1)]).normalize());
    // parallel-transport frame: N starts as world up (wing thickness), Bn as -X (chord)
    const N=[], Bn=[]; let n0 = V(0,1,0);
    for(let i=0;i<=NS;i++){
      if(i){ const ax=new THREE.Vector3().crossVectors(T[i-1],T[i]); const sn=ax.length();
        if(sn>1e-9){ ax.divideScalar(sn); n0.applyAxisAngle(ax, Math.atan2(sn, T[i-1].dot(T[i]))); } }
      n0.sub(T[i].clone().multiplyScalar(n0.dot(T[i]))).normalize();
      N.push(n0.clone()); Bn.push(new THREE.Vector3().crossVectors(T[i],n0).normalize());
    }
    // ring point: u forward along the chord, v along the thickness; flat-topped superellipse with a thinner tail
    const ring = (i, sc, off)=>{ const [a,b,et,eb,tl]=S[i], out=[];
      for(let j=0;j<RS;j++){ const t=j/RS*Math.PI*2, cu=Math.cos(t), su=Math.sin(t);
        const u = a*Math.sign(cu)*Math.pow(Math.abs(cu), su>0?et:eb) * (cu<0 ? 1+.05*tl/.22 : 1);
        const v = b*Math.sign(su)*Math.pow(Math.abs(su), su>0?et:eb) * (cu<0 ? 1-tl*cu*cu : 1);
        out.push(P[i].clone().addScaledVector(N[i], v*sc).addScaledVector(Bn[i], -u*sc).addScaledVector(T[i], off)); }
      return out; };

    // mirrored mesh from a list of rings (right half + left half with flipped winding)
    const mesh = (rings, mat, apex)=>{
      const pos=[], idx=[], nr=rings.length, half=nr*RS + (apex?1:0);
      [1,-1].forEach(sd=>{ rings.forEach(r=>r.forEach(p=>pos.push(p.x,p.y,sd*p.z))); if(apex) pos.push(apex.x,apex.y,sd*apex.z); });
      for(let h=0;h<2;h++){ const o=h*half, f=(a,b,c2)=>h? idx.push(o+a,o+b,o+c2) : idx.push(o+a,o+c2,o+b);
        for(let i=0;i<nr-1;i++) for(let j=0;j<RS;j++){ const a=i*RS+j, b=i*RS+(j+1)%RS; f(a,a+RS,b); f(b,a+RS,b+RS); }
        if(apex) for(let j=0;j<RS;j++) f((nr-1)*RS+j, nr*RS, (nr-1)*RS+(j+1)%RS); }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); geo.setIndex(idx); geo.computeVertexNormals();
      return new THREE.Mesh(geo, mat); };

    const rings=[]; for(let i=0;i<=NS;i++) rings.push(ring(i,1,0));
    g.add(mesh(rings, B));
    // rounded rubber end plugs closing the drops
    const cap=[]; for(let k=0;k<=6;k++){ const th=k/7*Math.PI/2; cap.push(ring(NS, Math.cos(th), .007*Math.sin(th))); }
    g.add(mesh(cap, m.tire, P[NS].clone().addScaledVector(T[NS], .007)));

    // oval internal cable ports on the flat top of each wing, about 25-30 mm inboard of the bend
    let k=0; P.forEach((p,i)=>{ if(Math.abs(p.z-.158) < Math.abs(P[k].z-.158)) k=i; });
    [-1,1].forEach(sd=>{ const port=new THREE.Mesh(new THREE.SphereGeometry(1,18,8), m.dark);
      port.scale.set(.0034,.0011,.0058); const p=P[k].clone().addScaledVector(N[k], S[k][1]-.0003);
      port.position.set(p.x + .002, p.y, sd*p.z); g.add(port); });

    // slim stem in its own node: only links the bar to the steerer clamp, hidden behind the clamp in front view
    const stem = new THREE.Group(); stem.name = 'ATTACCO';
    stem.add(tube(V(0,0), V(c.x-.015, c.y), .0112, m.dark)); g.add(stem);
    return g;
  }
};
